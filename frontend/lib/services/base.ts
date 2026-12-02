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
    const response = await fetch("/api/base/", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch base: ${response.status}`);
    }

    return response.json() as Promise<Base>;
}
