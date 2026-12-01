"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function AuthGuard({
    children
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token && pathname !== "/auth") {
            setAuthorized(false);
            router.replace("/auth");
            return;
        }

        if (token && pathname === "/auth") {
            setAuthorized(false);
            router.replace("/profile");
            return;
        }

        setAuthorized(true);
    }, [pathname, router]);

    if (!authorized) return null;

    return <>
    <Navbar />
    {children}
    </>;
}