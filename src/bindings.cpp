#include <emscripten/bind.h>
#include <emscripten/val.h>

#include <algorithm>
#include <memory>

#include "Core/GameWorld.hpp"

#include "attack/Soldier.hpp"
#include "attack/Tank.hpp"
#include "attack/Balloon.hpp"

#include "defense/Wall.hpp"
#include "defense/Cannon.hpp"
#include "defense/Tower.hpp"
#include "defense/Structure.hpp"
#include "defense/TownHall.hpp"

namespace {

using emscripten::val;

types::Levels toLevel(int level) {
    level = std::clamp(level, 0, 4);
    return static_cast<types::Levels>(level);
}

const char* attackTypeName(attack::AttackType type) {
    switch (type) {
        case attack::AttackType::soldier: return "soldier";
        case attack::AttackType::spells:  return "spells";
        case attack::AttackType::tank:    return "tank";
        case attack::AttackType::balloon: return "balloon";
    }
    return "unknown";
}

const char* defenseTypeName(defense::DefenseType type) {
    switch (type) {
        case defense::DefenseType::wall:     return "wall";
        case defense::DefenseType::cannon:   return "cannon";
        case defense::DefenseType::tower:    return "tower";
        case defense::DefenseType::soldier:  return "soldier";
        case defense::DefenseType::townHall: return "townHall";
        case defense::DefenseType::structure: return "structure";
    }
    return "unknown";
}

val attackToVal(const attack::Block& unit) {
    const types::Pos pos = unit.getPosition();

    val result = val::object();
    result.set("type", attackTypeName(unit.getAttackType()));
    result.set("x", pos.x);
    result.set("y", pos.y);
    result.set("health", unit.getHealth());
    result.set("maxHealth", unit.getMaxHealth());
    result.set("damage", unit.getDamage());
    result.set("range", unit.getRange());
    result.set("attacking", unit.getAttackStatus());

    defense::Block* target = unit.getTarget();
    if (target && target->isAlive()) {
        const types::Pos targetPos = target->getPosition();
        result.set("hasTarget", true);
        result.set("targetType", defenseTypeName(target->getDefenseType()));
        result.set("targetX", targetPos.x);
        result.set("targetY", targetPos.y);
    } else {
        result.set("hasTarget", false);
    }

    return result;
}

val defenseToVal(const defense::Block& unit) {
    const types::Pos pos = unit.getPosition();

    val result = val::object();
    result.set("type", defenseTypeName(unit.getDefenseType()));
    result.set("x", pos.x);
    result.set("y", pos.y);
    result.set("health", unit.getHealth());
    result.set("maxHealth", unit.getMaxHealth());
    result.set("damage", unit.getDamage());
    result.set("range", unit.getRange());
    result.set("attacking", unit.getAttackStatus());

    attack::Block* target = unit.getTarget();
    if (target && target->isAlive()) {
        const types::Pos targetPos = target->getPosition();
        result.set("hasTarget", true);
        result.set("targetType", attackTypeName(target->getAttackType()));
        result.set("targetX", targetPos.x);
        result.set("targetY", targetPos.y);
    } else {
        result.set("hasTarget", false);
    }

    return result;
}

} // namespace

class WebGame {
public:
    WebGame() = default;

    WebGame(const WebGame&) = delete;
    WebGame& operator=(const WebGame&) = delete;

    void update(float deltaTime) {
        if (deltaTime <= 0.f) return;
        world_.update(std::min(deltaTime, 0.05f));
    }

    void addSoldier(int level, float x, float y) {
        world_.addAttack(
            std::make_unique<attack::Soldier>(toLevel(level), x, y));
    }

    void addTank(int level, float x, float y) {
        world_.addAttack(
            std::make_unique<attack::Tank>(toLevel(level), x, y));
    }

    void addBalloon(int level, float x, float y) {
        world_.addAttack(
            std::make_unique<attack::Balloon>(toLevel(level), x, y));
    }

    void addWall(int level, float x, float y) {
        addDefense(std::make_unique<defense::Wall>(toLevel(level), x, y));
    }

    void addCannon(int level, float x, float y) {
        addDefense(std::make_unique<defense::Cannon>(toLevel(level), x, y));
    }

    void addTower(int level, float x, float y) {
        addDefense(std::make_unique<defense::Tower>(toLevel(level), x, y));
    }

    void addStructure(int level, float x, float y) {
        addDefense(std::make_unique<defense::Structure>(toLevel(level), x, y));
    }

    void addTownHall(float x, float y) {
        addDefense(std::make_unique<defense::TownHall>(x, y));
    }

    val snapshot() const {
        val attacks = val::array();
        for (const auto& unit : world_.getAttacks()) {
            if (unit && unit->isAlive()) {
                attacks.call<void>("push", attackToVal(*unit));
            }
        }

        val defenses = val::array();
        for (const auto& unit : world_.getDefenses()) {
            if (unit && unit->isAlive()) {
                defenses.call<void>("push", defenseToVal(*unit));
            }
        }

        val stats = val::object();
        stats.set("attackerCount", aliveAttackerCount());
        stats.set("defenseCount", initialDefenseCount_);
        stats.set("aliveDefenseCount", aliveDefenseCount());
        stats.set("initialDefenseHealth", initialDefenseHealth_);
        stats.set("remainingDefenseHealth", remainingDefenseHealth());
        stats.set("townHallAlive", townHallAlive());
        stats.set("hasAttackers", world_.hasAttackers());
        stats.set("hasDefenders", world_.hasDefenders());

        val result = val::object();
        result.set("attacks", attacks);
        result.set("defenses", defenses);
        result.set("stats", stats);
        return result;
    }

private:
    template <typename T>
    void addDefense(std::unique_ptr<T> unit) {
        initialDefenseHealth_ += unit->getMaxHealth();
        ++initialDefenseCount_;
        world_.addDefense(std::move(unit));
    }

    int aliveAttackerCount() const {
        int count = 0;
        for (const auto& unit : world_.getAttacks()) {
            if (unit && unit->isAlive()) ++count;
        }
        return count;
    }

    int aliveDefenseCount() const {
        int count = 0;
        for (const auto& unit : world_.getDefenses()) {
            if (unit && unit->isAlive()) ++count;
        }
        return count;
    }

    int remainingDefenseHealth() const {
        int health = 0;
        for (const auto& unit : world_.getDefenses()) {
            if (unit && unit->isAlive()) health += unit->getHealth();
        }
        return health;
    }

    bool townHallAlive() const {
        for (const auto& unit : world_.getDefenses()) {
            if (unit && unit->isAlive() &&
                unit->getDefenseType() == defense::DefenseType::townHall) {
                return true;
            }
        }
        return false;
    }

    GameWorld world_;
    int initialDefenseHealth_ = 0;
    int initialDefenseCount_ = 0;
};

EMSCRIPTEN_BINDINGS(towerdefense) {
    emscripten::class_<WebGame>("TowerDefenseGame")
        .constructor<>()
        .function("update", &WebGame::update)
        .function("addSoldier", &WebGame::addSoldier)
        .function("addTank", &WebGame::addTank)
        .function("addBalloon", &WebGame::addBalloon)
        .function("addWall", &WebGame::addWall)
        .function("addCannon", &WebGame::addCannon)
        .function("addTower", &WebGame::addTower)
        .function("addStructure", &WebGame::addStructure)
        .function("addTownHall", &WebGame::addTownHall)
        .function("snapshot", &WebGame::snapshot);
}
