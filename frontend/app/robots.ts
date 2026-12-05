import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: [
                    "/base",
                    "/attack",
                    "/training",
                    "/profile",
                    "/search",
                    "/clans",
                    "/shop",
                    "/canvas",
                ],
            },
        ],
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
