import { apiRequest } from "../api";

export interface UserProfile {
    user_id?: string;
    username?: string;
    clan?: string | null;
    role?: string | null;
    trophies?: number;
}

export interface SearchUser {
    username: string;
    trophies: number;
    clan: string | null;
    user_id?: string;
}

export function getUser(token: string, username: string) {
    return apiRequest<UserProfile>(
        `/api/user/user?username=${encodeURIComponent(username)}`,
        { token }
    );
}

export function getUserById(token: string, userId: string) {
    return apiRequest<UserProfile>(
        `/api/user/user?user_id=${encodeURIComponent(userId)}`,
        { token }
    );
}

export function searchUsers(token: string, username: string) {
    return apiRequest<{ status: string; users: SearchUser[] }>(
        `/api/user/search?username=${encodeURIComponent(username)}`,
        { token }
    );
}
