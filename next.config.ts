import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  experimental: { inlineCss: true },
};
export default config;
