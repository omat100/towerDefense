import uuid

from flask import Blueprint, request

from mongoengine.errors import NotUniqueError

from ..models.user import User
from ..models.attack import Army, Troop, TROOPS, STARTER_TROOPS
from .. models.base import Base
from ..utils.resources import accrue_resources, add_resources

from flask_jwt_extended import jwt_required, get_jwt_identity

attack_bp = Blueprint("attack", __name__, url_prefix="/api/attack")

GRID_WIDTH = 20
GRID_HEIGHT = 15

### choosing an enemy function
def _get_enemy(trophies, user_id, _range=250, attempts=0):
    if trophies < 0: return None
    queryset = User.objects(
        trophies__gte=max(0, trophies - _range),
        trophies__lte=trophies + _range,
        user_id__ne=user_id,
        base__ne=None
    )
    opponents = next(
        queryset.aggregate({"$sample": {"size": 1}}),
        None
    )
    if opponents:
        opponents = User.objects(pk=opponents["_id"]).first()

    if opponents is None:
        if attempts > 5: return User.objects(user_id__ne=user_id, base__ne=None).order_by("?").first()
        return _get_enemy(trophies, user_id, _range+100, attempts+1)
    return opponents

def _calculate(number: int, ways=5):
    return int(number/ways);


def _ensure_army(user_id):
    army = Army.objects(user_id=user_id).first()
    if army: return army

    try:
        return Army(
            user_id=user_id,
            troops=[
                Troop(troop_type=troop_type, count=count)
                for troop_type, count in STARTER_TROOPS.items()
            ]
        ).save()
    except NotUniqueError:
        return Army.objects(user_id=user_id).first()


def _is_non_negative_int(value):
    return isinstance(value, int) and not isinstance(value, bool) and value >= 0


def _town_hall_position(buildings):
    occupied = {(b.position.x, b.position.y) for b in buildings if b.position is not None}
    if not occupied: return GRID_WIDTH // 2, GRID_HEIGHT // 2

    cx = sum(x for x, _ in occupied) // len(occupied)
    cy = sum(y for _, y in occupied) // len(occupied)
    cells = (
        (x, y)
        for y in range(GRID_HEIGHT)
        for x in range(GRID_WIDTH)
        if (x, y) not in occupied
    )
    return min(cells, key=lambda c: (c[0] - cx) ** 2 + (c[1] - cy) ** 2, default=None)


### returns the current player's troop roster and counts
@attack_bp.get("/troops")
@jwt_required()
def get_troops():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404

    army = _ensure_army(user.user_id)
    counts = {
        troop.troop_type: troop.count
        for troop in army.troops
    }

    return {
        "status": "success",
        "troops": [
            {"type": troop_type, "count": counts.get(troop_type, 0)}
            for troop_type in TROOPS
        ]
    }, 200


@attack_bp.get("/base")
@jwt_required()
def get_base():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    accrue_resources(user)
    opponent = _get_enemy(
        trophies=user.trophies,
        user_id=user.user_id,
    )
    if opponent is None: return {"status": "No opponents available right now"}, 404

    base = opponent.base
    if not base: return {"status": "The enemy has no base"}, 404
    accrue_resources(opponent)

    buildings =[
        {
            "building_id": building.b_id,
            "building_type": building.b_type,
            "building_level": building.level,
            "position": {
                "x": building.position.x,
                "y": building.position.y
            }
        } for building in base.buildings if building.position is not None
    ]

    # The database only stores a Town Hall level, not a placed Town Hall.
    if not any(building["building_type"] == "TownHall" for building in buildings):
        town_hall_position = _town_hall_position(base.buildings)
        if town_hall_position is not None:
            x, y = town_hall_position
            buildings.append({
                "building_id": "town-hall",
                "building_type": "TownHall",
                "building_level": base.town_hall_level or 1,
                "position": {"x": x, "y": y}
            })

    return{
        "status": "success",
        "opponent": opponent.username,
        "opponent_id": str(opponent.user_id),
        "gold": _calculate(opponent.gold or 0),
        "elixir": _calculate(opponent.elixir or 0),
        "town_hall_level": base.town_hall_level or 1,
        "buildings": buildings
    }, 200


@attack_bp.patch("/end")
@jwt_required()
def end_of_battle():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status":"No user found"}, 404
    accrue_resources(user)

    data = request.get_json(silent=True) or {}
    stars = data.get("stars")
    gold_obtained = data.get("gold")
    elixir_obtained = data.get("elixir")
    opponent_id = data.get("opponent_id")
    troops_used = data.get("troops_used") or {}
    # stars can be zero jyada dimag mat laga
    if stars is None: return {"status": "No stars found"}, 400
    if not _is_non_negative_int(stars) or stars > 3: return {"status": "stars must be 0-3"}, 400
    if not _is_non_negative_int(gold_obtained): return {"status": "gold is invalid"}, 400
    if not _is_non_negative_int(elixir_obtained): return {"status": "elixir is invalid"}, 400
    if opponent_id is None: return {"status": "opponent_id is not found"}, 400
    if not isinstance(troops_used, dict): return {"status": "troops_used is invalid"}, 400

    try:
        opponent = User.objects(user_id=uuid.UUID(str(opponent_id))).first()
    except (AttributeError, TypeError, ValueError):
        return {"status": "invalid opponent_id"}, 400
    if opponent is None: return {"status": "No opponent is found"}, 404
    if opponent == user: return{"status": "Cant attack on self"}, 403
    accrue_resources(opponent)

    army = _ensure_army(user.user_id)
    troops = {troop.troop_type: troop for troop in army.troops}
    for troop_type, count in troops_used.items():
        if troop_type not in TROOPS: return {"status": f"Unknown troop: {troop_type}"}, 400
        if not _is_non_negative_int(count): return {"status": f"{troop_type} count is invalid"}, 400
        if count > (troops[troop_type].count if troop_type in troops else 0):
            return {"status": f"Not enough {troop_type}"}, 400

    # Never pay out more than the opponent actually has available.
    gold_obtained = min(gold_obtained, _calculate(opponent.gold or 0))
    elixir_obtained = min(elixir_obtained, _calculate(opponent.elixir or 0))

    gold_before = user.gold or 0
    elixir_before = user.elixir or 0
    add_resources(user, gold=gold_obtained, elixir=elixir_obtained)
    # Only count what actually fit in storage.
    gold_obtained = (user.gold or 0) - gold_before
    elixir_obtained = (user.elixir or 0) - elixir_before

    opponent.gold = max(0, opponent.gold - gold_obtained)
    opponent.elixir = max(0, opponent.elixir - elixir_obtained)

    if stars == 0:
        user.trophies = max(0, user.trophies - 30)
        opponent.trophies += 34

    elif stars == 1:
        user.trophies += 12
        opponent.trophies = max(0, opponent.trophies - 10)

    elif stars == 2:
        user.trophies += 24
        opponent.trophies = max(0, opponent.trophies - 20)

    else:
        user.trophies += 35
        opponent.trophies = max(0, opponent.trophies - 30)

    for troop_type, count in troops_used.items():
        if count: troops[troop_type].count -= count

    army.save()
    user.save()
    opponent.save()
    return {
        "status": "transaction done",
        "gold": user.gold,
        "elixir": user.elixir,
        "trophies": user.trophies,
        "loot": {"gold": gold_obtained, "elixir": elixir_obtained}
    }, 200
