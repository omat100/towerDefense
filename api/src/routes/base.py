from flask import Blueprint, request
from ..models.base import Base, Building, Position
from ..models.user import User
from ..models.shop_item import BUILDINGS, ShopItem
from ..utils.resources import accrue_resources, resource_capacity, resource_rates
from flask_jwt_extended import jwt_required, get_jwt_identity

base_bp = Blueprint("base", __name__, url_prefix="/api/base")

GRID_WIDTH = 20
GRID_HEIGHT = 15


def _ensure_town_hall(base):
    """Repair bases created before the Town Hall was stored as a building."""
    if any(building.b_type == "TownHall" for building in base.buildings):
        return

    occupied = {
        (building.position.x, building.position.y)
        for building in base.buildings
        if building.position is not None
    }
    if not occupied:
        x, y = GRID_WIDTH // 2, GRID_HEIGHT // 2
    else:
        cx = sum(px for px, _ in occupied) // len(occupied)
        cy = sum(py for _, py in occupied) // len(occupied)
        cells = (
            (px, py)
            for py in range(GRID_HEIGHT)
            for px in range(GRID_WIDTH)
            if (px, py) not in occupied
        )
        position = min(
            cells,
            key=lambda c: (c[0] - cx) ** 2 + (c[1] - cy) ** 2,
            default=None
        )
        if position is None: return
        x, y = position

    base.buildings.append(Building(
        b_type="TownHall",
        level=base.town_hall_level or 1,
        position=Position(x=x, y=y)
    ))
    base.save()


### returns the entire base of self
@base_bp.get("/")
@jwt_required()
def get_all_base_data():
    user_id = get_jwt_identity()
    user = User.objects(user_id=user_id).first()
    
    if not user: return {"status": "No user found"}, 404
    if not user.base: return {"status": "No base found"}, 404

    base = user.base
    _ensure_town_hall(base)
    accrue_resources(user)
    gold_capacity, elixir_capacity = resource_capacity(base)
    gold_rate, elixir_rate = resource_rates(base)

    return {
        "status": "success",
        "gold": user.gold or 0,
        "elixir": user.elixir or 0,
        "gold_capacity": gold_capacity,
        "elixir_capacity": elixir_capacity,
        "gold_per_minute": gold_rate,
        "elixir_per_minute": elixir_rate,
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

### info of a particular block of self
@base_bp.post("/info")
@jwt_required()
def get_info():
    user_id = get_jwt_identity()
    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No user found"}, 404
    if not user.base: return {"status": "No base found"}, 404

    data = request.get_json(silent=True) or {}
    b_id = data.get("building_id")
    if not b_id: return {"status": "No building id"}, 400
    building = user.base.buildings.filter(b_id=b_id).first()
    if not building: return {"status": "No building found"}, 404

    return {
        "status": "success",
        "item": {
            "building_id": building.b_id,
            "building_type": building.b_type,
            "building_level": building.level,
            "position": {
                "x": building.position.x,
                "y": building.position.y
            }
        }
    }

### upgrade a particular block for self
@base_bp.patch("/upgrade")
@jwt_required()
def upgrade_block():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No User found"}, 404

    data = request.get_json(silent=True) or {}
    b_id = data.get("building_id")
    if not b_id: return {"status": "No building id"}, 400

    base = user.base
    if not base: return {"status": "No base"}, 404
    accrue_resources(user)

    building = base.buildings.filter(b_id=b_id).first()
    if not building: return {"status": "No building found"}, 404

    gold = user.gold
    elixir = user.elixir

    if building.b_type not in BUILDINGS: return {"status": f"{building.b_type} is not a valid b_type"}, 403
    item = ShopItem.objects(building_type=building.b_type).first()

    if(
        item.gold_cost * (building.level + 1) > gold
        or item.elixir_cost * (building.level + 1) > elixir
    ):
        return {"status": "Not enought resources to upgrade"}, 403

    if building.level >= 5:
        return {"status": "building level is already max"}, 403
    try:
        user.gold -= item.gold_cost * (building.level + 1)
        user.elixir -= item.elixir_cost * (building.level + 1)
        building.level +=1
        user.save()
        base.save()
        return {"status": "success"}, 200
    except Exception as e:
        return {"status": f"{str(e)}"}, 500

@base_bp.patch("/position")
@jwt_required()
def change_position():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user found"}, 404
    if not user.base: return {"status": "No such base found"}, 404


    base = user.base
    if not base: return {"status": "No base"}, 404
    accrue_resources(user)
    data = request.get_json(silent=True) or {}
    b_id = data.get("building_id")
    x = data.get("x")
    y = data.get("y")
    if not b_id: return {"status": "No building id"}, 400

    building = base.buildings.filter(b_id=b_id).first()
    if not building: return {"status": "No building found"}, 404
    if (
        not isinstance(x, int)
        or isinstance(x, bool)
        or not isinstance(y, int)
        or isinstance(y, bool)
    ):
        return {"status": "Position must be integers"}, 400
    if x < 0 or y < 0 or x >= GRID_WIDTH or y >= GRID_HEIGHT:
        return {"status": "Position out of bounds"}, 400

    try:
        for _building in base.buildings:
            if (
                _building.b_id != building.b_id
                and _building.position is not None
                and _building.position.x == x
                and _building.position.y == y
            ):
                return {"status": "Position already occupied"}, 409
        if building.position is None:
            building.position = Position(x=x, y=y)
        else:
            building.position.x = x
            building.position.y = y
        base.save()
        return {
            "success": "success",
            "message": f"block moved to ({x},{y})"
        }, 200
    except Exception as e:
        return {"status": f"{str(e)}"}, 403

# Direct building creation is disabled. Buildings are acquired through /api/shop/buy.
# # add a block
# @base_bp.post("/add")
# @jwt_required()
# def add_block():
#     user = User.objects(user_id=get_jwt_identity()).first()
#     if not user: return {"status": "no such user"}, 404
#
#     if not user.base: return {"status": "User has no base"}, 404
#
#     data = request.get_json(silent=True) or {}
#
#     block = data.get("block")
#     positionx = data.get("x")
#     positiony = data.get("y")
#
#     if not block: return {"status": "No block"}, 400
#     if positionx is None: return {"status": "No positionx"}, 400
#     if positiony is None: return {"status": "No positiony"}, 400
#     try:
#         for building in user.base.buildings:
#             if building.position.x == positionx and building.position.y == positiony:
#                 return {"error": "Position already occupied"}, 409
#         building = Building(
#             b_type=block,
#             position = Position(x=positionx, y=positiony)
#         )
#         user.base.buildings.append(building)
#         user.base.save()
#         return {"status": "success"}
#     except Exception as e:
#         return {"status": f"{str(e)}"}, 400
