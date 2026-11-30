// This is the file where wall is defined
// a wall will be of a particular level
// According to that level its health will be given

#pragma once

#include "DefenseType.hpp"
#include "Block.hpp"

// std
#include <unordered_map>
#include <cstdint>

#include "../types/Levels.hpp"

namespace defense{
    // Walls are pure health: they buy time for the defenses behind them.
    inline std::unordered_map<types::Levels, std::uint16_t> strength_health_map
     = {
        {types::Levels::Level1, 400},
        {types::Levels::Level2, 550},
        {types::Levels::Level3, 750},
        {types::Levels::Level4, 1000},
        {types::Levels::Level5, 1300},
     };

    class Wall : public Block {
    public:
        Wall(types::Levels wallType, float x, float y)
        : Block(static_cast<int>(strength_health_map[wallType]),
                DefenseType::wall, x, y, 0, 0.f, 0.f) {}

        // Walls do not attack.
        void attack(float) override {}
    };
}
