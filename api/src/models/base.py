from mongoengine import Document, EmbeddedDocument, StringField, EmbeddedDocumentField, IntField, EmbeddedDocumentListField

from .user import User

BUILDINGS = (
    "Wall","Cannon", "Tower"
)

class Position(EmbeddedDocument):
    x = IntField(required=True)
    y = IntField(required=True);

class Building(EmbeddedDocument):
    b_type = StringField(choices=BUILDINGS, required=True)
    level = IntField(required=True, default=1)
    position = EmbeddedDocumentField(Position);

class Base(Document):
    user_id = StringField(required=True)
    name = StringField(default="Main Village")
    town_hall_level = IntField(default=1, min_value=1, max_value=5)
    buildings = EmbeddedDocumentListField(Building)

    meta = {
        "collection": "bases"
    }