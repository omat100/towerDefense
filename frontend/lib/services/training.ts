import { apiRequest } from "../api";
import type { AttackTroop, TroopType } from "./attack";

export interface TrainingResponse {
    status: string;
    troops: string;
    gold: number;
    elixir: number;
    count: number;
}

export async function getTrainingRoster(token: string) {
    const result = await apiRequest<{ status: string; troops: Partial<Record<TroopType, number>> }>(
        "/api/train/",
        { token }
    );
    const types: TroopType[] = ["Soldier", "Tank", "Balloon"];
    return types.map((type): AttackTroop => ({ type, count: result.troops[type] ?? 0 }));
}

export function trainTroops(token: string, troop: TroopType, quantity: number) {
    return apiRequest<TrainingResponse>("/api/train/buy", {
        method: "PATCH",
        token,
        body: { troop, quantity }
    });
}
