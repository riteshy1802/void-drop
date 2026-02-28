import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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