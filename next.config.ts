import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
  async rewrites() {
    const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN;

    if (!cloudFrontDomain) {
      console.warn("⚠️ NEXT_PUBLIC_CLOUDFRONT_DOMAIN is not defined in .env");
    }

    return [
      {
        source: "/get-file/:path*",
        destination: `${cloudFrontDomain}/:path*`,
      },
    ];
  },
};

export default nextConfig;