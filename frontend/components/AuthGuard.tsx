"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "./Navbar";
import { clearSession, getTokenExpiry } from "@/lib/session";
import {
    WinterEffects,
    WinterThemeProvider,
    WinterThemeToggle,
} from "./WinterTheme";

const PUBLIC_PATHS = new Set(["/", "/how-to-play", "/about"]);

export default function AuthGuard({
    children
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const isPublic = pathname === "/auth" || PUBLIC_PATHS.has(pathname);
    const [authorized, setAuthorized] = useState(isPublic);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (pathname === "/auth") {
            const expiresAt = token ? getTokenExpiry(token) : null;
            if (token && expiresAt !== null && expiresAt <= Date.now()) {
                clearSession(token);
                setAuthorized(true);
                return;
            }

            if (token) {
                setAuthorized(false);
                router.replace("/base");
                return;
            }

            setAuthorized(true);
            return;
        }

        if (PUBLIC_PATHS.has(pathname)) {
            setAuthorized(true);
            return;
        }

        if (!token) {
            setAuthorized(false);
            router.replace("/auth");
            return;
        }

        let expiryTimer: ReturnType<typeof setTimeout> | undefined;
        let redirecting = false;

        function expireSession() {
            if (redirecting || !token) return;
            if (!clearSession(token)) return;

            redirecting = true;
            setAuthorized(false);
            router.replace("/auth");
        }

        function scheduleExpiryCheck() {
            if (!token) return;
            const expiresAt = getTokenExpiry(token);
            if (expiresAt === null) return;

            const remaining = expiresAt - Date.now();
            if (remaining <= 0) {
                expireSession();
                return;
            }

            expiryTimer = setTimeout(
                scheduleExpiryCheck,
                Math.min(remaining, 2_147_000_000)
            );
        }

        function checkWhenActive() {
            if (document.visibilityState === "visible") {
                if (expiryTimer) clearTimeout(expiryTimer);
                scheduleExpiryCheck();
            }
        }

        scheduleExpiryCheck();
        document.addEventListener("visibilitychange", checkWhenActive);
        window.addEventListener("focus", checkWhenActive);
        setAuthorized(true);

        return () => {
            if (expiryTimer) clearTimeout(expiryTimer);
            document.removeEventListener("visibilitychange", checkWhenActive);
            window.removeEventListener("focus", checkWhenActive);
        };
    }, [pathname, router]);

    if (!authorized) return null;

    return (
        <WinterThemeProvider>
            <Navbar />
            <WinterEffects />
            {pathname === "/auth" && (
                <WinterThemeToggle className="winter-toggle-auth" />
            )}
            {children}
        </WinterThemeProvider>
    );
}
