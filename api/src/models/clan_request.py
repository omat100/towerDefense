from mongoengine import Document, ReferenceField, StringField, DateTimeField
from datetime import datetime, timezone

from .user import User
from .clan import Clan

def _utcnow():
    return datetime.now(timezone.utc)

class OrganisationJoinRequest(Document):

    user = ReferenceField(User, required=True)
    organisation = ReferenceField(Clan, required=True)

    status = StringField(
        choices=["PENDING", "APPROVED", "REJECTED"],
        default="PENDING"
    )

    requested_at = DateTimeField(default=_utcnow)
    reviewed_at = DateTimeField(null=True)
    reviewed_by = ReferenceField(User, null=True)

    meta = {
        "collection": "clan_to_join_request",
        "indexes": [
            {
                "fields": ["user", "clan"],
                "unique": True
            }
        ]
    }
