import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  images: {
    // Images des éléments : Supabase Storage + n'importe quelle URL https
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
