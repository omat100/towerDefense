import type { NextConfig } from "next";

const PRIVATE_ROUTES = [
  "/base",
  "/attack",
  "/training",
  "/profile",
  "/search",
  "/clans",
  "/shop",
  "/canvas",
];

const nextConfig: NextConfig = {
  async headers() {
    return PRIVATE_ROUTES.map((route) => ({
      source: `${route}/:path*`,
      headers: [
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow",
        },
      ],
    }));
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
