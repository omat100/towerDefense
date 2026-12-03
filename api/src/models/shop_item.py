from mongoengine import Document, StringField, IntField

BUILDINGS = (
    "Wall",
    "Cannon",
    "Tower",
    "GoldMine",
    "GoldStorage",
    "ElixirMine",
    "ElixirStorage",
)

class ShopItem(Document):
    building_type = StringField(choices=BUILDINGS, required=True, unique=True)
    gold_cost = IntField(required=True, min_value=0)
    elixir_cost = IntField(required=True, min_value=0)
    meta = {
        "collection": "shop"
    }

    def to_dict(self):
        return {
            "item": self.building_type,
            "gold_cost": self.gold_cost,
            "elixir_cost": self.elixir_cost
        }