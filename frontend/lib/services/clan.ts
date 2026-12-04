import { apiRequest } from "../api";

export interface ClanMember {
    name?: string;
    username?: string;
    role?: string;
    trophies?: number;
}

export interface ClanMembersResponse {
    clan_name?: string;
    members?: ClanMember[];
}

export interface ClanActionResponse {
    status?: string;
    message?: string;
}

export interface ClanSummary {
    clan_id?: string;
    clan_name?: string;
    clan_member_count?: number;
    created_at?: string | null;
}

export interface ClanSearchResponse {
    status?: string;
    clans?: ClanSummary[];
}

export interface ClanJoinRequestInfo {
    request_id?: string;
    username?: string;
    trophies?: number;
    requested_at?: string | null;
}

export interface ClanRequestsResponse {
    status?: string;
    clan_name?: string;
    requests?: ClanJoinRequestInfo[];
}

export interface MyClanResponse {
    status?: string;
    clan?: ClanSummary | null;
    role?: string;
    members?: ClanMember[];
}

export function getMyClan(token: string) {
    return apiRequest<MyClanResponse>("/api/clan/me", { token });
}

export function searchClans(token: string, query: string) {
    return apiRequest<ClanSearchResponse>(
        `/api/clan/search?q=${encodeURIComponent(query)}`,
        { token }
    );
}

export function getJoinRequests(token: string) {
    return apiRequest<ClanRequestsResponse>("/api/clan/requests", { token });
}

export function getClanMembers(token: string, clanName: string) {
    return apiRequest<ClanMembersResponse>(
        `/api/clan/get-member?clan_name=${encodeURIComponent(clanName)}`,
        { token }
    );
}

export function createClan(token: string, clanName: string) {
    return apiRequest<ClanActionResponse>("/api/clan/create", {
        method: "POST",
        token,
        body: { clan_name: clanName }
    });
}

export function requestJoinClan(token: string, clanName: string) {
    return apiRequest<ClanActionResponse>("/api/user/ask-join", {
        method: "POST",
        token,
        body: { clan_name: clanName }
    });
}

export function reviewJoinRequest(
    token: string,
    username: string,
    status: "APPROVED" | "REJECTED"
) {
    return apiRequest<ClanActionResponse>("/api/clan/add", {
        method: "POST",
        token,
        body: { username, status }
    });
}

export function removeClanMember(token: string, username: string) {
    return apiRequest<ClanActionResponse>("/api/clan/remove", {
        method: "POST",
        token,
        body: { username }
    });
}

export function changeClanRole(
    token: string,
    username: string,
    role: "MEMBER" | "ELDER" | "CO-LEADER"
) {
    return apiRequest<ClanActionResponse>("/api/clan/change-role", {
        method: "PATCH",
        token,
        body: { username, role }
    });
}
