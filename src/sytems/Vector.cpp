#include "Vector.hpp"

namespace systems{
    types::Pos directionVector(types::Pos start, types::Pos end){
        types::Pos result;
        result.x = (end.x - start.x);
        result.y = (end.y - start.y);
        return result;
    }
    float distance(types::Pos start, types::Pos end){
        float x2 = std::pow(end.x - start.x, 2);
        float y2 = std::pow(end.y - start.y, 2);
        return std::sqrtf(x2+y2);
    }
    float distance(types::Pos directionVector){
        return std::sqrtf(directionVector.x * directionVector.x + directionVector.y*directionVector.y);
    }
    float distanceToSegment(types::Pos point, types::Pos start, types::Pos end){
        const float dx = end.x - start.x;
        const float dy = end.y - start.y;
        const float lengthSquared = dx * dx + dy * dy;

        if(lengthSquared <= 0.0001f) return distance(point, start);

        float t = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
        if(t < 0.f) t = 0.f;
        if(t > 1.f) t = 1.f;

        return distance(point, types::Pos{start.x + t * dx, start.y + t * dy});
    }
    types::Pos unitVector(types::Pos directionVector){
        const float length = distance(directionVector);
        if(length <= 0.0001f) return types::Pos{0.f, 0.f};
        return types::Pos{directionVector.x/length, directionVector.y/length};
    }
    types::Pos scale(types::Pos vector, float scalar){
        return types::Pos{vector.x*scalar, vector.y*scalar};
    }
}
