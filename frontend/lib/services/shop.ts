import { apiRequest } from "../api";
import type { BuildingType } from "../buildings";

export interface ShopItem {
    item: BuildingType;
    gold: number;
    elixir: number;
    can_buy: boolean;
}

export interface ShopItemsResponse {
    gold?: number;
    elixir?: number;
    items: ShopItem[];
}

export interface BuyItemResponse {
    status: string;
    message?: string;
    error?: string;
    building_id?: string;
    x?: number;
    y?: number;
}

export function getShopItems(token: string) {
    return apiRequest<ShopItemsResponse>("/api/shop/items", {
        method: "GET",
        token
    });
}

export function buyItem(
    token: string,
    item: BuildingType,
    x?: number,
    y?: number
) {
    return apiRequest<BuyItemResponse>("/api/shop/buy", {
        method: "POST",
        token,
        body: x === undefined || y === undefined ? { item } : { item, x, y }
    });
}
