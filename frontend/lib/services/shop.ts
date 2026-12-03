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
}

export function getShopItems(token: string) {
    return apiRequest<ShopItemsResponse>("/api/shop/items", {
        method: "GET",
        token
    });
}

export function buyItem(token: string, item: BuildingType) {
    return apiRequest<BuyItemResponse>("/api/shop/buy", {
        method: "POST",
        token,
        body: { item }
    });
}
