import type { NextConfig } from "next";

// Where /api/* is forwarded (ROADMAP D5). The browser only ever calls this app's
// own /api/... URLs, so login cookies stay first-party and the backend host is
// never exposed to browser code. Read at build time: change it, then rebuild.
const backendUrl = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
