"use client";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

import { usePathname } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();
    if(pathname == "/auth") return null;
    return (
        <nav className="navbar">
            <h3><b>Tower Defense</b></h3>
            <ul>
                <li><Link href="/base">
                    Base
                </Link></li>
                <li><Link href="/how-to-play">
                    Guide
                </Link></li>
                <li><Link href="/attack">
                    Attack
                </Link></li>
                <li><Link href="/training">
                    Train
                </Link></li>
                <li><Link href="/profile">
                    Profile
                </Link></li>
                <li><Link href="/search">
                    Search
                </Link></li>
                <li><Link href="/clans">
                    Clans
                </Link></li>
                <li>
                    <LogoutButton />
                </li>
            </ul>
        </nav>
    )
}
