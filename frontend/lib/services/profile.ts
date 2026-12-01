import { apiRequest } from "../api";

interface ProfileResponse {
    token?: string;
    status?: string;
    message?: string;
}

export async function getUser(token: string, username: string) {
    const response = await fetch(
        `http://localhost:6050/api/user/user?username=${encodeURIComponent(username)}`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    return response.json();
}