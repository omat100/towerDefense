import { apiRequest } from "../api";
export interface Base {
    buildings: Building[];
}

export interface Building {
    building_id: string;
    building_type: string;
    building_level: number;
    position: {
        x: number;
        y: number;
    };
}

export async function getSelfBase(token: string): Promise<Base> {
    return apiRequest("/api/base/", {
        method: "GET",
        token
    });
}
