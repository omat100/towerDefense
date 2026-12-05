import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

// Update this date when the public pages change.
const lastModified = new Date("2026-12-06T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: siteUrl,
            lastModified,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${siteUrl}/how-to-play`,
            lastModified,
            changeFrequency: "monthly",
            priority: 0.7,
        },
        {
            url: `${siteUrl}/about`,
            lastModified,
            changeFrequency: "monthly",
            priority: 0.5,
        },
    ];
}
