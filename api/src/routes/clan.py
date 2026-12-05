from flask import Blueprint, request
from datetime import datetime, timezone

from ..models.user import User
from ..models.clan import Clan
from ..models.clan_request import ClanJoinRequest

from flask_jwt_extended import jwt_required, get_jwt_identity
from ..utils.permissions import role_required

clan_bp = Blueprint("clan", __name__, url_prefix="/api/clan")

POWER_ORDER = {
    "MEMBER": 0,
    "ELDER": 1,
    "COLEADER": 2,
    "COLEADER": 2,
    "LEADER": 3,
}

def _utcnow():
    return datetime.now(timezone.utc)

def _member_dict(user):
    return {
        "user_id": str(user.user_id),
        "username": user.username,
        "name": user.username,
        "role": user.role,
        "trophies": user.trophies,
    }

def _has_clan_role(user, *roles):
    return user is not None and user.role in roles

def _permission_denied():
    return {"status": "failed", "message": "Permission denied"}, 403

@clan_bp.post("/add")
@role_required("LEADER", "COLEADER")
def add_user():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No such user"}, 404
    if not _has_clan_role(user, "LEADER", "COLEADER"): return _permission_denied()
    if not user.clan: return {"status": "user has no clan"}, 403

    clan = user.clan
    requested_username = data.get("username")
    if not requested_username: return {"status": "No requested username"}, 400
    requested_user = User.objects(username=requested_username).first()

    if not requested_user: return {"status": "No such requested user"}, 404
    if requested_user.clan: return {"status": "User is already in a clan"}, 409

    join_request = ClanJoinRequest.objects(
        user=requested_user,
        clan=clan,
        status="PENDING"
    ).first()

    if not join_request: return {"status":"No such join request"}, 404

    status = data.get("status")

    if not status: return {"status": "No status"}, 403
    if status not in ["APPROVED", "REJECTED"]: return {"status": f"{status} is not a correct kind of status"}, 403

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
    data = request.get_json(silent=True) or {}
    
    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "No such user found"}, 404
    if not _has_clan_role(user, "LEADER", "COLEADER", "ELDER"):
        return _permission_denied()
    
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

    if POWER_ORDER.get(user.role, -1) > POWER_ORDER.get(user_tbr.role, -1):
        user_tbr.clan = None
        user_tbr.role = "PLAYER"
        from_clan.clan_member_count = max(1, from_clan.clan_member_count - 1)
        from_clan.save()
        user_tbr.save()
        return {"status": "success", "message": "user removed"}, 200
    
    return {"status": f"{user.role} can not remove {user_tbr.role}"}, 403

#this is for creating a clan
@clan_bp.post("/create")
@jwt_required()
def create_clan():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    if user.clan: return {"status": "You are already in a clan"}, 409

    data = request.get_json(silent=True) or {}
    clan_name = (data.get("clan_name") or "").strip()
    if not clan_name: return {"status": "No clan name"}, 400
    if len(clan_name) > 50: return {"status": "clan name cant be bigger than 50 chars"}, 403

    clan = None
    try:
        clan = Clan(clan_name=clan_name)
        clan.save()
        user.clan = clan
        user.role = "LEADER"
        user.save()
    except Exception as e:
        if clan is not None:
            Clan.objects(clan_id=clan.clan_id).delete()
        return {"status": f"{str(e)}"}, 403

    return {
        "status": "success",
        "message": f"{clan_name} created",
        "clan_name": clan.clan_name
    }, 201

        
@clan_bp.patch("/change-role")
@role_required("LEADER", "COLEADER")
def change_user_role():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    if not _has_clan_role(user, "LEADER", "COLEADER"):
        return _permission_denied()
    if not user.clan: return {"status": "User has no clan"}, 403

    data = request.get_json(silent=True) or {}
    requested_username = data.get("username")
    new_role = data.get("role")

    if not requested_username: return {"status": "No requested username"}, 400
    if not new_role: return {"status": "No role"}, 400
    if new_role not in ["MEMBER", "ELDER", "COLEADER", "COLEADER"]:
        return {"status": "No known role"}, 400
    if new_role == "COLEADER": new_role = "COLEADER"

    requested_user = User.objects(username=requested_username).first()
    if not requested_user: return {"status": "No such user"}, 404
    if requested_user.clan != user.clan:
        return {"status": "User is not in your clan"}, 400
    if requested_user.user_id == user.user_id:
        return {"status": "You cannot change your own role"}, 403

    if POWER_ORDER.get(requested_user.role, -1) >= POWER_ORDER.get(user.role, -1):
        return {"status": f"{user.role} cant change {requested_user.role}'s role"}, 403
    if POWER_ORDER.get(new_role, -1) >= POWER_ORDER.get(user.role, -1):
        return {"status": f"{user.role} can't assign {new_role} to a member"}, 403

    requested_user.role = new_role
    requested_user.save()

    return {"status": "success", "message": f"{requested_username} is now {new_role}"}, 200

@clan_bp.get("/get-member")
@jwt_required()
def get_members():
    clan_name = request.args.get("clan_name")
    if not clan_name: return {"status": "No clan name"}, 400

    clan = Clan.objects(clan_name=clan_name).first()
    if not clan: return {"status": "No such clan"}, 404

    users = User.objects(clan=clan).order_by("-trophies")

    return {
        "status": "success",
        "clan_name": clan.clan_name,
        "members": [_member_dict(user) for user in users]
    }, 200


@clan_bp.get("/me")
@jwt_required()
def get_my_clan():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    if not user.clan: return {"status": "No clan", "clan": None}, 200

    clan = user.clan
    users = User.objects(clan=clan).order_by("-trophies")

    return {
        "status": "success",
        "clan": {
            "clan_id": str(clan.clan_id),
            "clan_name": clan.clan_name,
            "clan_member_count": clan.clan_member_count,
            "created_at": clan.created_at.isoformat() if clan.created_at else None,
        },
        "role": user.role,
        "members": [_member_dict(member) for member in users]
    }, 200


@clan_bp.get("/requests")
@jwt_required()
def get_join_requests():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No such user"}, 404
    if not _has_clan_role(user, "LEADER", "COLEADER"):
        return _permission_denied()
    if not user.clan: return {"status": "User has no clan"}, 403

    requests = ClanJoinRequest.objects(
        clan=user.clan,
        status="PENDING"
    ).order_by("requested_at")

    return {
        "status": "success",
        "clan_name": user.clan.clan_name,
        "requests": [
            {
                "request_id": str(join_request.request_id),
                "username": join_request.user.username,
                "trophies": join_request.user.trophies,
                "requested_at": (
                    join_request.requested_at.isoformat()
                    if join_request.requested_at else None
                ),
            }
            for join_request in requests
        ]
    }, 200


@clan_bp.get("/search")
@jwt_required()
def search_clans():
    query = (request.args.get("q") or "").strip()

    if query:
        clans = Clan.objects(clan_name__icontains=query)
    else:
        clans = Clan.objects()

    clans = clans.order_by("clan_name").limit(50)

    return {
        "status": "success",
        "clans": [
            {
                "clan_id": str(clan.clan_id),
                "clan_name": clan.clan_name,
                "clan_member_count": clan.clan_member_count,
                "created_at": (
                    clan.created_at.isoformat()
                    if clan.created_at else None
                ),
            }
            for clan in clans
        ]
    }, 200

@clan_bp.patch("/leave")
@jwt_required()
def leave_clan():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user.clan: return {"status": "The user has no clan"}, 404
    if user.role == "LEADER":
        if user.clan.clan_member_count == 1:
            user.clan.delete()
        else:
            data = request.get_json(silent=True) or {}
            _leader = data.get("leader")
            leader = User.objects(user_id=_leader).first()
            if not leader: return {"status": "This user doesnt exist"}, 404
            if leader.clan != user.clan: return {"status": f"This user doesnt belong to {user.clan}"}, 400
            leader.role = "LEADER"
            leader.save()
    user.clan = None
    user.role = "PLAYER"
    user.save()
    return {"status": "success"}, 200
            