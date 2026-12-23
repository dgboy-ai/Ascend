import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Same-origin API proxy: browser calls /api/* on whatever origin it was
  // served from (PC, phone LAN, deployed domain); Next forwards to the
  // backend server-side. This removes CORS and the localhost trap on phones.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/:path*` }];
  },
};

export default nextConfig;
