import type { NextConfig } from "next";

const backend = (process.env.BACKEND_URL || "http://127.0.0.1:18080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/health", destination: `${backend}/actuator/health` },
      { source: "/api/:path*", destination: `${backend}/app/:path*` },
    ];
  },
};

export default nextConfig;
