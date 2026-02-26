import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Access the variable from your .env.local
    const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN;

    if (!cloudFrontDomain) {
      console.warn("⚠️ NEXT_PUBLIC_CLOUDFRONT_DOMAIN is not defined in .env");
    }

    return [
      {
        source: "/get-file/:path*",
        // Use a template literal to inject the variable
        destination: `${cloudFrontDomain}/:path*`,
      },
    ];
  },
};

export default nextConfig;