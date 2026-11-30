// cannon has damage and health values as well
// this will be given in pair format

#pragma once

#include "DefenseType.hpp"
#include "Block.hpp"

// types
#include "../types/Levels.hpp"
#include "../types/Pos.hpp"

// std
#include <cstdint>
#include <unordered_map>
#include <utility>

namespace defense{
    inline constexpr float cannonRange = 180.f;
    inline constexpr float cannonAttackInterval = 1.1f;

    // Long-range, slow-firing defense with high burst damage.
    inline std::unordered_map<types::Levels, std::pair<std::uint32_t, std::uint32_t>> cannonMaps = {
        {types::Levels::Level1, {260, 24}}, // health, damage
        {types::Levels::Level2, {330, 31}},
        {types::Levels::Level3, {420, 40}},
        {types::Levels::Level4, {530, 51}},
        {types::Levels::Level5, {670, 64}}
    };

    class Cannon : public Block {
        public:
        Cannon(types::Levels cannonType, float x, float y)
            : Block(static_cast<int>(cannonMaps[cannonType].first),
                    DefenseType::cannon,
                    x, y,
                    static_cast<int>(cannonMaps[cannonType].second),
                    cannonRange,
                    cannonAttackInterval) {}
    };
}
