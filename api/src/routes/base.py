from flask import Blueprint, request
from ..models.base import Base
from ..models.user import User
from flask_jwt_extended import jwt_required, get_jwt_identity

base_bp = Blueprint("base", __name__, url_prefix="/api/base")


### returns the entire base
@base_bp.get("/")
@jwt_required()
def get_all_base_data():
    user_id = get_jwt_identity()
    user = User.objects(user_id=user_id).first()
    
    if not user: return {"status": "No user found"}, 404
    if not user.base: return {"status": "No base found"}, 404

    base = user.base

    return {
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

### info of a particular block
@base_bp.post("/info")
@jwt_required()
def get_info():
    user_id = get_jwt_identity()
    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No user found"}, 404
    if not user.base: return {"status": "No base found"}, 404