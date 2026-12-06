#pragma once

namespace types
{
    enum class Reach{
        Ground,
        Ariel,
        GNA
    };

    // Ground and air units can hit ground targets; only GNA can hit air targets.
    constexpr bool canTarget(Reach attacker, Reach target) {
        return target != Reach::Ariel || attacker == Reach::GNA;
    }
} // namespace types

