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
        "gold": opponent.gold,
        "elixir": opponent.elixir,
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

