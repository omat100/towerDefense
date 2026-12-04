import { apiRequest } from "../api";

export type TroopType = "Soldier" | "Tank" | "Balloon";

export interface AttackTroop {
    type: TroopType;
    count: number;
}

export interface AttackBuilding {
    building_id: string;
    building_type: string;
    building_level: number;
    position: {
        x: number;
        y: number;
    };
}

export interface AttackBase {
    status: string;
    opponent: string;
    opponent_id: string;
    gold: number;
    elixir: number;
    town_hall_level: number;
    buildings: AttackBuilding[];
}

export interface EndBattlePayload {
    opponent_id: string;
    stars: number;
    gold: number;
    elixir: number;
    troops_used: Partial<Record<TroopType, number>>;
}

export interface EndBattleResponse {
    status: string;
    gold: number;
    elixir: number;
    trophies: number;
    loot: {
        gold: number;
        elixir: number;
    };
}

export function getTroops(token: string) {
    return apiRequest<{ status: string; troops: AttackTroop[] }>(
        "/api/attack/troops",
        { method: "GET", token }
    );
}

export function getAttackBase(token: string) {
    return apiRequest<AttackBase>("/api/attack/base", {
        method: "GET",
        token
    });
}

export function endBattle(token: string, payload: EndBattlePayload) {
    return apiRequest<EndBattleResponse>("/api/attack/end", {
        method: "PATCH",
        token,
        body: payload
    });
}
