import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.5', "192.168.1.7"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
