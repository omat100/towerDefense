"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
    const router = useRouter();

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        router.replace("/auth");
    }

    return (
        <button onClick={handleLogout}>
            Logout
        </button>
    );
}