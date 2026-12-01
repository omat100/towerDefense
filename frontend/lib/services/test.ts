import { apiRequest } from "../api"

export async function test(){
    return apiRequest("/api/test", {
        method:"GET"
    });
}