import { apiRequest } from "../api";

export interface UserProfile {
    user_id?: string;
    username?: string;
    clan?: string | null;
    role?: string | null;
    trophies?: number;
}

export function getUser(token: string, username: string) {
    return apiRequest<UserProfile>(
        `/api/user/user?username=${encodeURIComponent(username)}`,
        { token }
    );
}
