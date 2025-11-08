import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  sassOptions: {
    includePaths: ["./src/styles"],
  },
  images: {
    domains: [
      "chicandshopqatar.com",
      "cdn.chicandshopqatar.com",
      "admin.chicandshopqatar.com",
      "uat.chicandshopqatar.com",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.chicandshopqatar.com",
      },
    ],
  },
  env: {
    APP_VERSION: process.env.APP_VERSION || "2.0.9",
  },
  // Rewrite API calls to proxy external API endpoints
  // This avoids CORS issues by proxying through Next.js server
  async rewrites() {
    // Use environment variables or default to production API
    const api0Base = 
      process.env.NEXT_PUBLIC_API0_URL?.replace(/\/api0\/?$/, "") || 
      "https://admin.chicandshopqatar.com";
    const api1Base = 
      process.env.NEXT_PUBLIC_API1_URL?.replace(/\/api1\/?$/, "") || 
      "https://admin.chicandshopqatar.com";

    return [
      {
        source: "/api0/:path*",
        destination: `${api0Base}/api0/:path*`,
      },
      {
        source: "/api1/:path*",
        destination: `${api1Base}/api1/:path*`,
      },
    ];
  },
};

export default nextConfig;
