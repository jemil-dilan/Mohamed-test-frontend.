import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image autonome pour le Dockerfile de production.
  output: "standalone",
  reactStrictMode: true,
};

export default nextConfig;
