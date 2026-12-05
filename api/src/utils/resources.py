from datetime import datetime, timedelta

BASE_CAPACITY = 2000
GOLD_MINE_RATE = {1: 10, 2: 20, 3: 35, 4: 55, 5: 80}
ELIXIR_MINE_RATE = {1: 10, 2: 20, 3: 35, 4: 55, 5: 80}
GOLD_STORAGE_CAPACITY = {1: 2000, 2: 3500, 3: 5500, 4: 8000, 5: 12000}
ELIXIR_STORAGE_CAPACITY = {1: 2000, 2: 3500, 3: 5500, 4: 8000, 5: 12000}


def resource_rates(base):
    gold = elixir = 0
    if base:
        for building in base.buildings:
            if building.b_type == "GoldMine":
                gold += GOLD_MINE_RATE.get(building.level, 0)
            elif building.b_type == "ElixirMine":
                elixir += ELIXIR_MINE_RATE.get(building.level, 0)
    return gold, elixir


def resource_capacity(base):
    gold = elixir = BASE_CAPACITY
    if base:
        for building in base.buildings:
            if building.b_type == "GoldStorage":
                gold += GOLD_STORAGE_CAPACITY.get(building.level, 0)
            elif building.b_type == "ElixirStorage":
                elixir += ELIXIR_STORAGE_CAPACITY.get(building.level, 0)
    return gold, elixir


def add_resources(user, gold=0, elixir=0):
    """Credit resources without ever exceeding storage capacity."""
    gold_capacity, elixir_capacity = resource_capacity(user.base)
    user.gold = min(gold_capacity, (user.gold or 0) + gold)
    user.elixir = min(elixir_capacity, (user.elixir or 0) + elixir)


def accrue_resources(user):
    if not user:
        return

    now = datetime.utcnow()
    last = user.last_resource_update

    if last is None or last > now:
        user.last_resource_update = now
        user.save()
        return

    gold_capacity, elixir_capacity = resource_capacity(user.base)

    # Clamp existing overflow (e.g. loot credited before capacity was enforced).
    gold = min(user.gold or 0, gold_capacity)
    elixir = min(user.elixir or 0, elixir_capacity)

    minutes = int((now - last).total_seconds() // 60)
    if minutes > 0:
        gold_rate, elixir_rate = resource_rates(user.base)

        if gold < gold_capacity:
            gold = min(gold_capacity, gold + gold_rate * minutes)
        if elixir < elixir_capacity:
            elixir = min(elixir_capacity, elixir + elixir_rate * minutes)

        user.last_resource_update = last + timedelta(minutes=minutes)

    user.gold = gold
    user.elixir = elixir
    user.save()
