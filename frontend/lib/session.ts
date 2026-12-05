export function getTokenExpiry(token: string): number | null {
    try {
        const payload = token.split(".")[1];
        if (!payload) return null;

        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
        const claims = JSON.parse(decoded) as { exp?: unknown };

        return typeof claims.exp === "number" ? claims.exp * 1000 : null;
    } catch {
        return null;
    }
}

export function clearSession(expectedToken?: string): boolean {
    if (typeof window === "undefined") return false;

    const currentToken = localStorage.getItem("token");
    if (!currentToken || (expectedToken && currentToken !== expectedToken)) {
        return false;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    return true;
}

export function redirectToLogin() {
    if (typeof window !== "undefined" && window.location.pathname !== "/auth") {
        window.location.replace("/auth");
    }
}
