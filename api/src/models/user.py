import uuid
from .clan import Clan
from mongoengine import Document, UUIDField, StringField, ReferenceField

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
    role = StringField(choices=ROLES, default="PLAYER")
    clan = ReferenceField(Clan, required=False, null=True)

    def to_dict(self):
        return {
            "user_id": str(self.user_id),
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "clan_id": self.clan.clan_id,
            "clan": self.clan.clan_name
        }
    
    