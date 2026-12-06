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
    inline constexpr float balloonPace = 90.f;
    inline constexpr float balloonRange = 65.f;
    inline constexpr float balloonAttackInterval = 0.7f;

    // Fast, fragile unit with good damage. Intended to bypass walls later.
    inline std::unordered_map<types::Levels, std::pair<std::uint32_t, std::uint32_t>> balloonMaps = {
        {types::Levels::Level1, {160, 22}}, // health, damage
        {types::Levels::Level2, {195, 28}},
        {types::Levels::Level3, {240, 35}},
        {types::Levels::Level4, {295, 44}},
        {types::Levels::Level5, {360, 55}}
    };

    class Balloon : public Block {
        public:
        Balloon(types::Levels balloonType, float x, float y)
            : Block(balloonPace,
                    static_cast<int>(balloonMaps[balloonType].first),
                    AttackType::balloon,
                    x, y,
                    static_cast<int>(balloonMaps[balloonType].second),
                    balloonRange,
                    balloonAttackInterval,
                    types::Reach::Ariel) {}
    };
}
