const PRODUCTION_URL = "https://tower-defense-roan-gamma.vercel.app";

function resolveSiteUrl() {
    if (process.env.NEXT_PUBLIC_SITE_URL) {
        return process.env.NEXT_PUBLIC_SITE_URL;
    }

    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
        return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }

    return process.env.NODE_ENV === "production"
        ? PRODUCTION_URL
        : "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl().replace(/\/+$/, "");
export const siteName = "Tower Defense";
export const siteDescription =
    "Tower Defense is a free browser strategy game. Build and upgrade your base, train troops, raid enemy bases, and join clans with other players.";
export const ogImageAlt = "Tower Defense — free browser strategy game";
export const contactEmail = "omanandthakur@gmail.com";
export const githubUrl = "https://github.com/omat100/towerDefense";
export const creators = ["Om Thakur", "Trinav Sircar"];
