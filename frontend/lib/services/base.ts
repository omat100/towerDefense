
import { apiRequest } from "../api";
import type { BuildingType } from "../buildings";

export interface Building {
    building_id: string;
    building_type: BuildingType;
    building_level: number;
    position: {
        x: number;
        y: number;
    };
}

export interface Base {
    status: string;
    gold?: number;
    elixir?: number;
    town_hall_level?: number;
    buildings: Building[];
}

export function getSelfBase(token: string) {
    return apiRequest<Base>("/api/base/", {
        method: "GET",
        token
    });
}

export function getBuildingInfo(token: string, building_id: string) {
    return apiRequest<{ status: string; item: Building }>("/api/base/info", {
        method: "POST",
        token,
        body: { building_id }
    });
}

export function upgradeBuilding(token: string, building_id: string) {
    return apiRequest<{ status: string }>("/api/base/upgrade", {
        method: "PATCH",
        token,
        body: { building_id }
    });
}

export function changeBuildingPosition(
    token: string,
    building_id: string,
    x: number,
    y: number
) {
    return apiRequest<{ success: string; message: string }>("/api/base/position", {
        method: "PATCH",
        token,
        body: { building_id, x, y }
    });
}

export function addBuilding(
    token: string,
    block: BuildingType,
    x: number,
    y: number
) {
    return apiRequest<{ status: string }>("/api/base/add", {
        method: "POST",
        token,
        body: { block, x, y }
    });
}
