import uuid
from datetime import datetime
from .clan import Clan
from .base import Base
from mongoengine import Document, UUIDField, StringField, ReferenceField, IntField, DateTimeField, CASCADE

ROLES = ("LEADER", "CO_LEADER", "ELDER", "MEMBER", "PLAYER")

# LEADER = add member and declare war and can kick out everyone (must be always included in war)
# CO_LEADER = add member and can kick out elder and member (must be always included in war)
# ELDER = can kick out member
# MEMBER = a player with no rights
# PLAYER = a player without a clan

class User(Document):
    meta = {"collection": "users"}

    user_id = UUIDField(primary_key=True, default=uuid.uuid4)
    username = StringField(max_length=50, required=True, unique=True)
    email = StringField(max_length=255, required=True, unique=True)
    password_hash = StringField(required=True)
    trophies = IntField(min_value=0, default=0)
    role = StringField(choices=ROLES, default="PLAYER")
    clan = ReferenceField(Clan, required=False, null=True)
    base = ReferenceField(Base, reverse_delete_rule=CASCADE)
    gold = IntField(default=1000, min_value=0)
    elixir = IntField(default=1000, min_value=0)
    last_resource_update = DateTimeField(default=datetime.utcnow)

    def to_dict(self):
        return {
            "user_id": str(self.user_id),
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "trophies": self.trophies,
            "clan_id": self.clan.clan_id if self.clan else None,
            "clan": self.clan.clan_name if self.clan else None
        }
    
    