import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
    title: "Sign In or Create a Free Account",
    description:
        "Sign in to Tower Defense or create a free account to build your base, train troops, raid enemy bases, and join clans.",
    robots: {
        index: false,
        follow: true,
    },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
    return children;
}
