from flask import Blueprint, request
from datetime import datetime, timezone
import uuid

from flask_jwt_extended import jwt_required, get_jwt_identity

from ..models.clan_request import ClanJoinRequest
from ..models.user import User
from ..models.clan import Clan

# this blueprint is basically post acc creation user actions
# such as sending requests to join clans
user_bp = Blueprint("user", __name__, url_prefix="/api/user")

@user_bp.post("/ask-join")
@jwt_required()
def ask_to_join_clan():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    user = User.objects(user_id=user_id).first()
    if not user: return {"status": "no such user exists"}, 404

    to_join = data.get("clan_name")

    clan = Clan.objects(clan_name=to_join).first()
    if not clan: return {"status": "No such clan found"}, 404

    if(user.clan == clan): return {"status": "you are already in this clan"}, 403
    if clan.clan_member_count >= 50: return {"status": "This clan consist of 50 members"}, 403

    existing_request = ClanJoinRequest.objects(user=user, clan=clan).first()
    if existing_request:
        if existing_request.status == "PENDING":
            return {"status": "request already pending"}, 409

        existing_request.status = "PENDING"
        existing_request.requested_at = datetime.now(timezone.utc)
        existing_request.reviewed_at = None
        existing_request.reviewed_by = None
        existing_request.save()
        return {"status": "success", "message": "request sent successfully"}, 201

    try:
        clan_to_join = ClanJoinRequest(
            user=user,
            clan=clan
        )
        clan_to_join.save()
        return {"status": "success", "message":"request sent successfully"}, 201
    except Exception as e:
        return {"status": f"{str(e)}"}, 400

@user_bp.get("/user")
@jwt_required()
def get_profile():
    username = (request.args.get("username") or "").strip()
    user_id = (request.args.get("user_id") or "").strip()

    if user_id:
        try:
            user = User.objects(user_id=uuid.UUID(user_id)).first()
        except ValueError:
            return {"status": "invalid profile id"}, 400
    elif username:
        user = User.objects(username=username).first()
    else:
        return {"status": "username or profile id is required"}, 400

    if not user: return {"status": "no such user found"}, 404
    return {
        "user_id": user.user_id,
        "username": user.username,
        "clan": user.clan.clan_name if user.clan else None,
        "role": user.role if user.role else None,
        "trophies": user.trophies
    }, 200


@user_bp.get("/search")
@jwt_required()
def search_user():
    temp = User.objects(user_id=get_jwt_identity())
    if not temp: return {"status": "No such user exist"}, 404

    query = (request.args.get("username") or "").strip()

    if not query: users = User.objects().limit(6)
    else: users = User.objects(username__icontains=query).order_by("-trophies").limit(6)

    return {
        "status": "success",
        "users": [
            {
                "username": user.username,
                "trophies": user.trophies,
                "clan": user.clan.clan_name if user.clan else None
            } for user in users
        ]
    }, 200

