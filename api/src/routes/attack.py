from flask import Blueprint, request

from ..models.user import User
from .. models.base import Base

from flask_jwt_extended import jwt_required, get_jwt_identity

attack_bp = Blueprint("attack", __name__, url_prefix="/api/attack")

### choosing an enemy function
def _get_enemy(trophies, user_id, _range=250, attempts=0):
    if trophies < 0: return None
    opponents = User.objects(
        trophies__gte=max(0, trophies - _range),
        trophies__lte=trophies + _range,
        user_id__ne=user_id
    ).order_by("?").first()
    if opponents is None:
        if attempts > 5: return User.objects(user_id__ne=user_id).order_by("?").first()
        return _get_enemy(trophies, user_id, _range+100, attempts+1)
    return opponents

def _calculate(number: int, ways=5):
    return int(number/ways);


@attack_bp.get("/base")
@jwt_required()
def get_base():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    opponent = _get_enemy(
        trophies=user.trophies,
        user_id=user.user_id,
    )
    if opponent is None: return {"status": "leaks in trpphies"}, 500

    base = opponent.base
    if not base: return {"status": "The enemy has no base"}, 404

    return{
        "status": "success",
        "opponent": opponent.username,
        "opponent_id": opponent.user_id,
        "gold": _calculate(opponent.gold),
        "elixir": _calculate(opponent.elixir),
        "buildings":[
            {
                "building_id": building.b_id,
                "building_type": building.b_type,
                "building_level": building.level,
                "position": {
                    "x": building.position.x,
                    "y": building.position.y
                }
            } for building in base.buildings
        ]
    }, 200


@attack_bp.patch("/end")
@jwt_required()
def end_of_battle():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status":"No user found"}, 404

    data = request.get_json()
    stars = data.get("stars")
    gold_obtained = data.get("gold")
    elixir_obtained = data.get("elixir")
    opponent = data.get("opponent")
    # stars can be zero jyada dimag mat laga
    if stars is None: return {"status": "No stars found"}, 400
    if gold_obtained is None: return {"status": "gold_obtained is not found"},400
    if elixir_obtained is None: return {"status": "elixir_obtained is not found"},400
    if opponent is None: return {"status": "opponent is not found"}, 400

    user.gold += gold_obtained
    user.elixir += elixir_obtained
    opponent.gold -= gold_obtained
    opponent.elixir -= elixir_obtained

    if stars == 0:
        user.trophies = max(0, user.trophies - 30)
        opponent.trophies += 34

    elif stars == 1:
        user.trophies += 12
        opponent.trophies = max(0, opponent.trophies - 10)

    elif stars == 2:
        user.trophies += 24
        opponent.trophies = max(0, opponent.trophies - 20)

    elif stars == 3:
        user.trophies += 35
        opponent.trophies = max(0, opponent.trophies - 30)

    else: return {"status": f"{stars} isnt a valid star count"}, 403

    user.save()
    opponent.save()
    return {
        "status": "transaction done"
    }, 200
