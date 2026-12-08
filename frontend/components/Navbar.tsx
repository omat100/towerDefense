"use client";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { WinterThemeToggle } from "./WinterTheme";

import { usePathname } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();
    if (pathname === "/auth") return null;

    const links = [
        { href: "/base", label: "Base" },
        { href: "/attack", label: "Attack" },
        { href: "/training", label: "Train" },
        { href: "/shop", label: "Shop" },
        { href: "/clans", label: "Clans" },
        { href: "/profile", label: "Profile" },
        { href: "/search", label: "Search" },
        { href: "/how-to-play", label: "Guide" },
    ];

    return (
        <nav className="navbar" aria-label="Main navigation">
            <Link href="/base" className="navbar-brand">
                <span className="navbar-brand-mark" aria-hidden="true">TD</span>
                <span>Tower Defense</span>
            </Link>
            <ul>
                {links.map(({ href, label }) => {
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={active ? "page" : undefined}
                            >
                                {label}
                            </Link>
                        </li>
                    );
                })}
                <li>
                    <WinterThemeToggle />
                </li>
                <li>
                    <LogoutButton />
                </li>
            </ul>
        </nav>
    )
}
