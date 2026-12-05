from flask import Blueprint, request

from ..models.user import User
from ..models.shop_item import ShopItem
from ..models.base import Building, Position
from ..utils.resources import accrue_resources, add_resources

from flask_jwt_extended import jwt_required, get_jwt_identity
shop_bp = Blueprint("shop", __name__, url_prefix="/api/shop")

GRID_WIDTH = 20
GRID_HEIGHT = 15


def _valid_position(x, y):
    return (
        isinstance(x, int)
        and not isinstance(x, bool)
        and isinstance(y, int)
        and not isinstance(y, bool)
        and 0 <= x < GRID_WIDTH
        and 0 <= y < GRID_HEIGHT
    )


def _position_occupied(base, x, y):
    return any(
        building.position is not None
        and building.position.x == x
        and building.position.y == y
        for building in base.buildings
    )


def _first_free_position(base):
    for y in range(GRID_HEIGHT):
        for x in range(GRID_WIDTH):
            if not _position_occupied(base, x, y):
                return x, y
    return None


## gets all items and their allowances
@shop_bp.get("/items")
@jwt_required()
def get_items():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404
    accrue_resources(user)
    shop_item = ShopItem.objects()
    gold = user.gold or 0
    elixir = user.elixir or 0
    return {
        "gold": gold,
        "elixir": elixir,
        "items":[
            {
                "item": item.building_type,
                "gold": item.gold_cost,
                "elixir": item.elixir_cost,
                "can_buy": gold >= item.gold_cost and elixir >= item.elixir_cost
            } for item in shop_item
        ]
    }

@shop_bp.post("/buy")
@jwt_required()
def buy_item():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404

    if not user.base: return {"status": "user has no base"}, 404
    accrue_resources(user)
    data = request.get_json(silent=True) or {}
    item = data.get("item")

    if item is None: return {"status": "No item found"}, 400
    shop_item = ShopItem.objects(building_type=item).first()
    if not shop_item: return {"status": f"No {item} found"}, 404

    x = data.get("x")
    y = data.get("y")

    if x is None and y is None:
        position = _first_free_position(user.base)
        if position is None: return {"status": "base is full"}, 409
        x, y = position
    elif not _valid_position(x, y):
        return {"status": "position out of bounds"}, 400

    if _position_occupied(user.base, x, y):
        return {"status": "position already occupied"}, 409

    gold = user.gold or 0
    elixir = user.elixir or 0

    if shop_item.gold_cost > gold or shop_item.elixir_cost > elixir:
        return{"status": "item not affordable"}, 403

    building = Building(
        b_type=item,
        position = Position(x=x, y=y)
    )

    user.gold = gold - shop_item.gold_cost
    user.elixir = elixir - shop_item.elixir_cost
    user.save()

    try:
        user.base.buildings.append(building)
        user.base.save()
    except Exception as e:
        # Refund if the building could not be added.
        add_resources(
            user,
            gold=shop_item.gold_cost,
            elixir=shop_item.elixir_cost,
        )
        user.save()
        return {"status": f"{str(e)}"}, 403

    return{
        "status": "success",
        "message": f"{item} added at ({x},{y})",
        "building_id": str(building.b_id),
        "x": x,
        "y": y
    }
