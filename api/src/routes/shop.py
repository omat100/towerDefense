from flask import Blueprint, request
from ..models.user import User
from ..models.shop_item import ShopItem
shop_bp = Blueprint("shop", __name__, url_prefix="/api/shop")

## gets all items and their allowances
@shop_bp.get("/items")
