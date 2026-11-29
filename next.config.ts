import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV || process.env.NEXT_PUBLIC_VERCEL_ENV || "" },
  allowedDevOrigins: process.env.AW360_TEST_LAN_HOST ? [process.env.AW360_TEST_LAN_HOST] : [],

  async headers() {
    const headers = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      ...["/editor/:path*", "/plugin/:path*", "/demo-login/:path*", "/login/:path*", "/api/:path*"].map(source => ({ source, headers })),
      { source: "/:path*", missing: [{ type: "host" as const, value: "demo\\.archwalk\\.app" }], headers },
      ...(process.env.VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"
        ? [{ source: "/:path*", headers }] : []),
    ];
  },
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
