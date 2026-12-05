import { clearSession, redirectToLogin } from "./session";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiOptions = {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: unknown;
    token?: string;
};

export async function apiRequest<T = unknown>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<T> {
    const { method = "GET", body, token } = options;

    const headers: Record<string, string> = {};

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const jwtError =
            response.status === 422 &&
            /token|jwt|authorization|signature/i.test(
                String(data?.msg ?? data?.message ?? "")
            );

        if (token && (response.status === 401 || jwtError)) {
            if (clearSession(token)) redirectToLogin();
        }

        throw new Error(
            data?.account || data?.message || data?.status || `Request failed: ${response.status}`
        );
    }

    return data as T;
}
