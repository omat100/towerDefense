from flask import Blueprint, request

from ..models.user import User
from ..models.clan import Clan

from ..utils.permissions import role_required

clan_bp = Blueprint("clan", __name__, url_prefix="/api/clan")

@clan_bp.post("/add")
@role_required("LEADER", "COLEADER")
def add_user():
    return {"status": "right"}, 200

