from flask import Blueprint, request
from ..models.user import User
from ..models.shop_item import ShopItem
from flask_jwt_extended import jwt_required, get_jwt_identity
shop_bp = Blueprint("shop", __name__, url_prefix="/api/shop")

## gets all items and their allowances
@shop_bp.get("/items")
@jwt_required()
def get_items():
    user = User(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404
    shop_item = ShopItem.objects()
    gold = user.gold
    elixer = user.elixer
    return {
        "items":[
            {
                "item": item.building_type,
                "gold": item.gold_cost,
                "elixer": item.elixer_cost,
                "can_buy": gold >= item.gold_cost and elixer >= item.elixer_cost
            } for item in shop_item
        ]
    }