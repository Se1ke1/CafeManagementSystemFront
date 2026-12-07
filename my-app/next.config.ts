import type { NextConfig } from "next";

const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:18080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: "/api/health", destination: `${backendUrl}/actuator/health` },
      { source: "/api/:path*", destination: `${backendUrl}/app/:path*` },
    ];
  },
};

export default nextConfig;
