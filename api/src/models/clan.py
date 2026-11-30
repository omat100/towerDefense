import uuid
from mongoengine import Document, UUIDField, StringField, IntField, DateTimeField
from datetime import datetime, timezone

def _utcnow():
    return datetime.now(timezone.utc)

class Clan(Document):
    meta = {"collection": "clans"}

    clan_id = UUIDField(primary_key=True, default=uuid.uuid4)
    clan_name = StringField(max_length=50, required=True, unique=True)
    clan_member_count = IntField(min_value=1, default= 1, max_value=50)
    created_at = DateTimeField(default=_utcnow)

    def to_dict(self):
        return {
            "clan_id": str(self.clan_id),
            "clan_name": self.clan_name,
            "email": self.email,
            "role": self.role,
            "clan": self.clan.name
        }
    