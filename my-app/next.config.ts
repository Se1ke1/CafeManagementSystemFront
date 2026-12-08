import type { NextConfig } from "next";

const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:18080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      // Session operations must use the same terminal cookie as the trusted order gateway.
      beforeFiles: [
        { source: "/api/:action(csrf|me|logout)", destination: "/api/kiosk/session/:action" },
        { source: "/api/orders/quote", destination: "/api/kiosk/session/orders/quote" },
        { source: "/api/users/:action(login|register)", destination: "/api/kiosk/session/users/:action" },
      ],
      afterFiles: [],
      fallback: [
        { source: "/api/health", destination: `${backendUrl}/actuator/health` },
        { source: "/api/:path*", destination: `${backendUrl}/app/:path*` },
      ],
    };
  },
};

export default nextConfig;
