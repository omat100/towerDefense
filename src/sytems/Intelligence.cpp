#include "Intelligence.hpp"

#include <algorithm>

namespace {

// Half a grid cell: a wall this close to the path is considered in the way.
constexpr float kWallBlockRadius = 20.f;

bool isWall(const defense::Block *defender){
    return defender->getDefenseType() == defense::DefenseType::wall;
}

float segmentParameter(types::Pos point, types::Pos start, types::Pos end){
    const float dx = end.x - start.x;
    const float dy = end.y - start.y;
    const float lengthSquared = dx * dx + dy * dy;

    if(lengthSquared <= 0.0001f) return 0.f;

    return ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
}

defense::Block* nearestDefense(types::Pos from, const std::vector<defense::Block*> &defenses){
    defense::Block *target = nullptr;
    float minDist = std::numeric_limits<float>::max();

    for(defense::Block *defender : defenses){
        const float dist = systems::distance(from, defender->getPosition());
        if(dist < minDist){
            minDist = dist;
            target = defender;
        }
    }

    return target;
}

// The wall closest to the attacker that actually crosses the path.
defense::Block* firstBlockingWall(types::Pos from, types::Pos to,
                                  const std::vector<defense::Block*> &walls){
    defense::Block *blocker = nullptr;
    float bestT = std::numeric_limits<float>::max();

    for(defense::Block *wall : walls){
        if(systems::distanceToSegment(wall->getPosition(), from, to) > kWallBlockRadius) continue;

        const float t = segmentParameter(wall->getPosition(), from, to);
        if(t <= 0.f || t >= 1.f) continue;

        if(t < bestT){
            bestT = t;
            blocker = wall;
        }
    }

    return blocker;
}

} // namespace

defense::Block* systems::findAttackTarget(attack::Block *attacker){
    if(!attacker) return nullptr;

    const types::Pos aPos = attacker->getPosition();
    const bool ignoresWalls = attacker->getReachType() == types::Reach::Ariel;

    std::vector<defense::Block*> nonWalls;
    std::vector<defense::Block*> walls;

    for(defense::Block *defender : types::defenders){
        if(!defender || !defender->isAlive()) continue;
        if(!types::canTarget(attacker->getReachType(), defender->getReachType())) continue;

        if(isWall(defender)) walls.push_back(defender);
        else nonWalls.push_back(defender);
    }

    // Air units fly over walls, so only non-wall buildings are targets.
    if(ignoresWalls) return nearestDefense(aPos, nonWalls);

    std::sort(nonWalls.begin(), nonWalls.end(),
        [aPos](defense::Block *a, defense::Block *b){
            return systems::distance(aPos, a->getPosition()) <
                   systems::distance(aPos, b->getPosition());
        });

    defense::Block *fallback = nullptr;
    for(defense::Block *candidate : nonWalls){
        defense::Block *blocker = firstBlockingWall(aPos, candidate->getPosition(), walls);
        if(!blocker) return candidate;

        if(!fallback) fallback = blocker;
    }

    // Every non-wall is shielded: break the wall in front of the nearest one.
    if(fallback) return fallback;

    // Only walls are left.
    return nearestDefense(aPos, walls);
}

defense::Block* systems::findClosestDefense(attack::Block *attacker){
    if(!attacker) return nullptr;

    const types::Pos aPos = attacker->getPosition();
    defense::Block *target = nullptr;
    float minDist = std::numeric_limits<float>::max();

    for(defense::Block *defender: types::defenders){
        if(!defender || !defender->isAlive()) continue;
        if(!types::canTarget(attacker->getReachType(), defender->getReachType())) continue;

        const float dist = systems::distance(aPos, defender->getPosition());
        if(dist < minDist){
            minDist = dist;
            target = defender;
        }
    }

    return target;
}

attack::Block* systems::findClosestAttack(defense::Block *defender){
    if(!defender) return nullptr;

    const types::Pos dPos = defender->getPosition();
    attack::Block *target = nullptr;
    float minDist = std::numeric_limits<float>::max();

    for(attack::Block *attacker: types::attackers){
        if(!attacker || !attacker->isAlive()) continue;
        if(!types::canTarget(defender->getReachType(), attacker->getReachType())) continue;

        const float dist = systems::distance(dPos, attacker->getPosition());
        if(dist < minDist){
            minDist = dist;
            target = attacker;
        }
    }
    
    return target;
}

std::vector<defense::Block*> systems::findDefenseRadius(attack::Block *attacker, float radius){
    if(!attacker) return {};
    
    std::vector<defense::Block*> allTargets;
    
    const types::Pos aPos = attacker->getPosition();
    for(defense::Block *defender : types::defenders){
        if(!defender || !defender->isAlive()) continue;
        if(!types::canTarget(attacker->getReachType(), defender->getReachType())) continue;
        
        const float dist = systems::distance(aPos, defender->getPosition());
        if(dist <= radius) allTargets.push_back(defender);
    }
    return allTargets;
}


std::vector<attack::Block*> systems::findAttackRadius(defense::Block *defender, float radius){
    if(!defender) return {};
    
    std::vector<attack::Block*> allTargets;
    
    const types::Pos dPos = defender->getPosition();
    for(attack::Block *attacker : types::attackers){
        if(!attacker || !attacker->isAlive()) continue;
        if(!types::canTarget(defender->getReachType(), attacker->getReachType())) continue;
        
        const float dist = systems::distance(dPos, attacker->getPosition());
        if(dist <= radius) allTargets.push_back(attacker);
    }
    return allTargets;
}
