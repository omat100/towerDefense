from flask import Blueprint, request
from datetime import datetime, timezone

from ..models.user import User
from ..models.clan import Clan
from ..models.clan_request import ClanJoinRequest

from flask_jwt_extended import jwt_required, get_jwt_identity
from ..utils.permissions import role_required

clan_bp = Blueprint("clan", __name__, url_prefix="/api/clan")

def _utcnow():
    return datetime.now(timezone.utc)

@clan_bp.post("/add")
@role_required("LEADER", "COLEADER")
def add_user():
    user_id = get_jwt_identity()
    data = request.get_json()

    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No such user"}, 404
    if not user.clan: return {"status": "user has no clan"}, 403

    clan = user.clan
    requested_username = data.get("username")
    if not requested_username: return {"status": "No requested username"}, 400
    requested_user = User.objects(username=requested_username).first()

    if not requested_user: return {"status": "No such requested user"}, 404

    join_request = ClanJoinRequest.objects(
        user=requested_user,
        clan=clan,
        status="PENDING"
    ).first()

    if not join_request: return {"status":"No such join request"}, 404

    status = data.get("status")

    if not status: return {"status": "No status"}, 403
    if not status not in ["APPROVED", "REJECTED"]: return {"status": f"{status} is not a correct kind of status"}, 403

    join_request.reviewed_at = _utcnow()
    join_request.reviewed_by = user

    if status == "REJECTED":
        join_request.status = "REJECTED"
        join_request.save()
        return {"status": "success", "message": "user successfully rejected"}, 201

    if clan.clan_member_count >= 50: return {"status": "The clan already has 50 members"}, 403
    join_request.status = "APPROVED"
    join_request.save()
    requested_user.clan = clan
    requested_user.role = "MEMBER"
    requested_user.save()
    clan.clan_member_count +=1
    clan.save()
    return {"status": "success", "message": f"{requested_username} is added"}, 201

    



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

        
@clan_bp.patch("/change-role")
@role_required("LEADER", "COLEADER")
def change_user_role():
    user_id = get_jwt_identity()
    user = User.objects(user_id=user_id).first()

    if not user: return {"status": "No such user"}, 404
    
    data = request.get_json()
    requested_username = data.get("username")
    new_role = data.get("role")

    requested_user = User.objects(username=requested_username).first()

    if not requested_username: return {"status": "No requested username"}, 400
    if not new_role: return {"status": "No role"}, 400
    if new_role not in ["MEMBER", "ELDER", "COLEADER"]: return {"status": "No known role"}, 400

    power = dict()
    for i, v in enumerate(["MEMBER", "ELDER", "COLEADER", "LEADER"]): power[v] = i

    if power[requested_user.role] >= power[user.role]: return {"status": f"{user.role} cant change {requested_user.role}'s role"}, 403
    if power[new_role] >= power[user.role]: return {"status": f"{user.role} can't assign {new_role} to a member"}, 403

    requested_user.role = new_role
    requested_user.save()

    return {"status": "success", "message": f"{requested_username} is not {new_role}"}, 201

@clan_bp.get("/get-member")
@jwt_required()
def get_members():
    clan_name = request.args.get("clan_name")
    clan = Clan.objects(clan_name=clan_name).order_by("-trophies")
    if not clan: return {"status": "No such clan"},404

    users = User.objects(clan=clan)

    return{
        "clan_name": clan_name,
        "members": [{
                "name": user.name,
                "role": user.role,
                "trophies": user.trophies
            } for user in users
        ]
    }