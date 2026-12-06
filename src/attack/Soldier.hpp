#pragma once

#include "Block.hpp"
#include "AttackType.hpp"

// types
#include "../types/Levels.hpp"
#include "../types/Pos.hpp"
#include "../types/Reach.hpp"

// std
#include <cstdint>
#include <unordered_map>
#include <utility>

namespace attack{
    inline constexpr float soldierPace = 70.f;
    inline constexpr float soldierRange = 55.f;
    inline constexpr float soldierAttackInterval = 0.6f;

    // Cheap, fast melee unit: low health, steady damage.
    inline std::unordered_map<types::Levels, std::pair<std::uint32_t, std::uint32_t>> soldierMaps = {
        {types::Levels::Level1, {90, 12}},  // health, damage
        {types::Levels::Level2, {110, 15}},
        {types::Levels::Level3, {135, 19}},
        {types::Levels::Level4, {165, 24}},
        {types::Levels::Level5, {200, 30}}
    };

    class Soldier : public Block {
        public:
        Soldier(types::Levels soldierType, float x, float y)
            : Block(soldierPace,
                    static_cast<int>(soldierMaps[soldierType].first),
                    AttackType::soldier,
                    x, y,
                    static_cast<int>(soldierMaps[soldierType].second),
                    soldierRange,
                    soldierAttackInterval, types::Reach::Ground) {}
    };
}
