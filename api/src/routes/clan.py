from flask import Blueprint, request

from ..models.user import User
from ..models.clan import Clan

from flask_jwt_extended import jwt_required, get_jwt_identity
from ..utils.permissions import role_required

clan_bp = Blueprint("clan", __name__, url_prefix="/api/clan")

@clan_bp.post("/add")
@role_required("LEADER", "COLEADER")
def add_user():
    user_id = get_jwt_identity()
    data = request.get_json()

    user = User(user_id=user_id).first()
    if not user: return {"status": "No such user"}, 404
    if not user.clan: return {"status": "user has no clan"}, 403

    clan = user.clan

    



# this is not a delete funcition
@clan_bp.post("/remove")
@role_required("LEADER", "COLEADER", "ELDER")
def remove_from_clan():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No such user found"}, 404
    
    clan_ = user.clan
    if not clan_: return {"status": "No such clan found"}, 404

    clan = clan_.clan_id

    user_to_be_removed = data.get("username")
    if not user_to_be_removed: return {"status": "No such user to be deleted in data"}, 404

    user_tbr = User.objects(username=user_to_be_removed).first()
    if not user_tbr: return {"status": "No such user to be removed found"}, 404

    from_clan = user_tbr.clan
    if not from_clan: return {"status": "No user clan found"}, 404
    if from_clan.clan_id != clan: return {"status": "Users clan and removed users clan dont match"}, 400

    power_order = dict()
    for i, v in enumerate(["MEMBER", "ELDER", "COLEADER", "LEADER"]): power_order[v] = i

    if power_order[user.role] > power_order[user_tbr.role]:
        user_tbr.clan = None
        from_clan.clan_member_count -= 1
        from_clan.save()
        user_tbr.save()
        return {"status": "success", "message": "user removed"}, 200
    
    return {"status": f"{user.role} can not remove {user_tbr.role}"}, 403

#this is for creating a clan
@clan_bp.post("/create")
@jwt_required()
def create_clan():
    user = get_jwt_identity()
    data = request.get_json()
    clan_name = data.get("clan_name")

    if len(clan_name) > 50: return {"status": "clan name cant be bigger than 50 chars"}, 403
    try:
        clan = Clan(
            clan_name = clan_name
        )
        clan.save()
        user.clan = clan
        user.role = "LEADER"

        user.save()

    except Exception as e:
        return {"status": f"{str(e)}"}, 403

        

