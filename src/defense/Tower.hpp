// Tower has damage and health values as well
// this will be given in pair format

#pragma once

#include "DefenseType.hpp"
#include "Block.hpp"

#include "../types/Levels.hpp"
#include "../types/Pos.hpp"

// std
#include <cstdint>
#include <unordered_map>
#include <utility>

namespace defense{
    inline constexpr float towerRange = 150.f;
    inline constexpr float towerAttackInterval = 0.45f;

    // Short-range rapid-fire defense. Its sustained damage is comparable to
    // the cannon, but it depends on enemies staying close.
    inline std::unordered_map<types::Levels, std::pair<std::uint32_t, std::uint32_t>> towerMaps = {
        {types::Levels::Level1, {220, 8}},  // health, damage
        {types::Levels::Level2, {280, 10}},
        {types::Levels::Level3, {355, 13}},
        {types::Levels::Level4, {445, 16}},
        {types::Levels::Level5, {560, 20}}
    };

    class Tower : public Block {
        public:
        Tower(types::Levels towerType, float x, float y)
            : Block(static_cast<int>(towerMaps[towerType].first),
                    DefenseType::tower,
                    x, y,
                    static_cast<int>(towerMaps[towerType].second),
                    towerRange,
                    towerAttackInterval,
                    types::Reach::GNA) {}
    };
}
