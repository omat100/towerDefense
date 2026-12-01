"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AuthGuard({
    children
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const token = localStorage.getItem("access_token");

        const publicPaths = ["/auth"];

        if (!token && !publicPaths.includes(pathname)) {
            router.replace("/auth");
        }

        if (token && pathname === "/auth") {
            router.replace("/");
        }
    }, [pathname, router]);

    return <>{children}</>;
}