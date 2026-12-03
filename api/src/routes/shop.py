from flask import Blueprint, request

from ..models.user import User
from ..models.shop_item import ShopItem
from ..models.base import Building, Position

from flask_jwt_extended import jwt_required, get_jwt_identity
shop_bp = Blueprint("shop", __name__, url_prefix="/api/shop")

## gets all items and their allowances
@shop_bp.get("/items")
@jwt_required()
def get_items():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404
    shop_item = ShopItem.objects()
    gold = user.gold
    elixir = user.elixir
    return {
        "items":[
            {
                "item": item.building_type,
                "gold": item.gold_cost,
                "elixir": item.elixir_cost,
                "can_buy": gold > item.gold_cost and elixir > item.elixir_cost
            } for item in shop_item
        ]
    }

@shop_bp.post("/buy")
@jwt_required()
def buy_item():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404

    if not user.base: return {"status": "user has no base"}, 404
    data = request.get_json()
    item = data.get("item")
    
    if item is None: return {"status": "No item found"}, 400
    shop_item = ShopItem.objects(building_type=item).first()
    if not shop_item: return {"status": f"No {item} found"}, 404

    if shop_item.gold_cost > user.gold or shop_item.elixir_cost > user.elixir:
        return{"status": "item not affordable"}, 403

    user.gold -= shop_item.gold_cost
    user.elixir -= shop_item.elixir_cost
    user.save()

    building = Building(
        b_type=item,
        position = Position(x=0, y=0)
    )

    try:
        for _building in user.base.buildings:
            if _building.position.x == 0 and _building.position.y == 0:
                return {"error": "Please free 0, 0 for adding an item"}, 409
        user.base.buildings.append(building)
        user.base.save()
        return{
            "status": "success",
            "message": f"{item} added at (0,0)"
        }
    except Exception as e:
        return {"status": f"{str(e)}"}, 403

