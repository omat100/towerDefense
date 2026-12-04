from mongoengine import (
    Document,
    EmbeddedDocument,
    EmbeddedDocumentListField,
    IntField,
    StringField,
    UUIDField,
)

TROOPS = ("Soldier", "Tank", "Balloon")

STARTER_TROOPS = {
    "Soldier": 20,
    "Tank": 10,
    "Balloon": 5,
}


class Troop(EmbeddedDocument):
    troop_type = StringField(choices=TROOPS, required=True)
    count = IntField(required=True, min_value=0, default=0)


class Army(Document):
    meta = {"collection": "armies"}

    user_id = UUIDField(required=True, unique=True)
    troops = EmbeddedDocumentListField(Troop, default=list)
