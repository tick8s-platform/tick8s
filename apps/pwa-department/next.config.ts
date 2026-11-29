import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@tick8s/types", "@tick8s/ui"],
};

export default nextConfig;
