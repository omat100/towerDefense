import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AuthGuard from "@/components/AuthGuard";
import {
    creators,
    siteDescription,
    siteName,
    siteUrl,
} from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: `${siteName} — Build Your Base, Train Troops, Raid Enemy Clans`,
        template: `%s | ${siteName}`,
    },
    description: siteDescription,
    applicationName: siteName,
    keywords: [
        "tower defense",
        "tower defense game",
        "free browser strategy game",
        "build base game",
        "train troops",
        "attack enemy base",
        "clan strategy game",
        "online tower defense",
    ],
    authors: creators.map((name) => ({ name })),
    creator: creators.join(" & "),
    publisher: siteName,
    category: "games",
    verification: {
        google: "googleb8967ff8df1d4031.html",
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        siteName,
        title: `${siteName} — Build Your Base, Train Troops, Raid Enemy Clans`,
        description: siteDescription,
    },
    twitter: {
        card: "summary_large_image",
        title: `${siteName} — Build Your Base, Train Troops, Raid Enemy Clans`,
        description: siteDescription,
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    formatDetection: {
        telephone: false,
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#080b08",
    colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <AuthGuard>
                    {children}
                </AuthGuard>
            </body>
        </html>
    );
}