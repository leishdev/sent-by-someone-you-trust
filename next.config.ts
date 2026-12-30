import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  // One address. The first one keeps working and leads here.
  redirects: async () => [{ source: "/:path*", has: [{ type: "host", value: "sent-by-someone-you-trust.vercel.app" }], destination: "https://safety-feature.vercel.app/:path*", permanent: true }],
  experimental: { inlineCss: true },
};
export default config;
