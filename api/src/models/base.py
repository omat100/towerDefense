from mongoengine import Document, EmbeddedDocument, StringField, EmbeddedDocumentField, IntField, EmbeddedDocumentListField, UUIDField
import uuid

BUILDINGS = (
    "TownHall",
    "Wall",
    "Cannon",
    "Tower",
    "GoldMine",
    "GoldStorage",
    "ElixirMine",
    "ElixirStorage",
)

class Position(EmbeddedDocument):
    x = IntField(required=True)
    y = IntField(required=True);

class Building(EmbeddedDocument):
    b_type = StringField(choices=BUILDINGS, required=True)
    b_id = UUIDField(primary_key=True, default=uuid.uuid4)
    level = IntField(required=True, default=1, min_value=1, max_value=5) # cause C++ max value = 5
    position = EmbeddedDocumentField(Position);

class Base(Document):
    user_id = UUIDField(required=True, unique=True)
    town_hall_level = IntField(default=1, min_value=1, max_value=5)
    buildings = EmbeddedDocumentListField(Building)

    meta = {
        "collection": "bases"
    }