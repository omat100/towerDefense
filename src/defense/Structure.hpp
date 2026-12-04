// Generic destructible building (economy buildings such as mines and storages).
// It has health but no attack, so it contributes to destruction without
// defending the base.
#pragma once

#include "Block.hpp"
#include "DefenseType.hpp"

#include "../types/Levels.hpp"

// std
#include <cstdint>
#include <unordered_map>

namespace defense{
    inline std::unordered_map<types::Levels, std::uint16_t> structure_health_map
     = {
        {types::Levels::Level1, 300},
        {types::Levels::Level2, 380},
        {types::Levels::Level3, 480},
        {types::Levels::Level4, 600},
        {types::Levels::Level5, 750},
     };

    class Structure : public Block {
    public:
        Structure(types::Levels structureType, float x, float y)
        : Block(static_cast<int>(structure_health_map[structureType]),
                DefenseType::structure, x, y, 0, 0.f, 0.f) {}

        // Structures do not attack.
        void attack(float) override {}
    };
} // namespace defense
