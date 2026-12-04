import { apiRequest } from "../api";

interface LoginResponse {
    access_token?: string;
    status?: string;
    message?: string;
    user?: {
        username?: string;
    };
}

export async function login(data: object){
    const response = await apiRequest<LoginResponse>("/api/auth/login",{
        method:"POST",
        body: data
    });
    if (response.access_token) {
        localStorage.setItem("token", response.access_token);
    }
    if (response.user?.username) {
        localStorage.setItem("username", response.user.username);
    }
    return response;
}

export async function register(data: object) {
    return apiRequest("/api/auth/register",{
        method:"POST",
        body:data
    });
}