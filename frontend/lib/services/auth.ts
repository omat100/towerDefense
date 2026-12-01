import { apiRequest } from "../api";

interface LoginResponse {
    access_token?: string;
    status?: string;
    message?: string;
}

export async function login(){
    const response = await apiRequest<LoginResponse>("/api/auth/login",{
        method:"POST",
    });
    if (response.access_token) {
        localStorage.setItem("token", response.access_token);
    }
    return response;
}

export async function register() {
    return apiRequest("/api/auth/register",{
        method:"POST"
    });
}