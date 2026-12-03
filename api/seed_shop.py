"""Seed the shop collection with the default building items.

Run from the repository root:

    python -m api.seed_shop
"""

from api.src.db.db import db
from api.src.models.shop_item import ShopItem

SHOP_ITEMS = [
    {"building_type": "Wall", "gold_cost": 50, "elixir_cost": 0},
    {"building_type": "Cannon", "gold_cost": 150, "elixir_cost": 20},
    {"building_type": "Tower", "gold_cost": 200, "elixir_cost": 40},
    {"building_type": "GoldMine", "gold_cost": 150, "elixir_cost": 0},
    {"building_type": "GoldStorage", "gold_cost": 200, "elixir_cost": 0},
    {"building_type": "ElixirMine", "gold_cost": 0, "elixir_cost": 150},
    {"building_type": "ElixirStorage", "gold_cost": 0, "elixir_cost": 200},
]


def main() -> None:
    # Importing api.src.db.db connects MongoEngine; ping confirms the DB is reachable.
    db.command("ping")

    for item in SHOP_ITEMS:
        existing = ShopItem.objects(
            building_type=item["building_type"]
        ).first()

        if existing:
            existing.gold_cost = item["gold_cost"]
            existing.elixir_cost = item["elixir_cost"]
            existing.save()
            print(f"updated {item['building_type']}")
        else:
            ShopItem(**item).save()
            print(f"created {item['building_type']}")


if __name__ == "__main__":
    main()
