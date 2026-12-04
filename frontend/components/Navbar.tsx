"use client";
import { useRouter } from "next/navigation";
import LogoutButton from "./LogoutButton";

import { usePathname } from "next/navigation";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    if(pathname == "/auth") return null;
    return (
        <nav className="navbar">
            <h3><b>Tower Defense</b></h3>
            <ul>
                <li><a onClick={() => router.replace("/base")}>
                    Base
                </a></li>
                <li><a onClick={() => router.replace("/attack")}>
                    Attack
                </a></li>
                <li><a onClick={() => router.replace("/profile")}>
                    Profile
                </a></li>
                <li><a onClick={() => router.replace("/clans")}>
                    Clans
                </a></li>
                {/* <li><a onClick={() => router.replace("/search")}>
                    Search
                </a></li> */}
                <li><a>
                    <LogoutButton />
                </a></li>
            </ul>
        </nav>
    )
}