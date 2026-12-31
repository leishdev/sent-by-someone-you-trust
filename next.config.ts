import type { NextConfig } from "next";

/** Steps that were renamed or removed when both recoveries became one */
const MOVED: Record<string, string> = {
  "c/c1": "c/c-internet", "c/c1b": "c/c-bank", "c/c-nobank": "c/c-bank-fail", "c/c2": "c/c-1930", "c/c-no1930": "c/c-1930-fail", "c/c2b": "c/c-tell", "c/c2c": "c/c-done", "c/c3": "c/c-done",
  "d/d4": "d/d-money", "d/d2": "d/d-internet", "d/d2b": "d/d-bank", "d/d2c": "d/d-remove", "d/d2d": "d/d-online", "d/d2e": "d/d-devices", "d/d2f": "d/d-pin", "d/d3": "d/d-tell", "d/d5": "d/d-done",
};

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  // One address. The first one keeps working and leads here.
  redirects: async () => [
    { source: "/:path*", has: [{ type: "host", value: "sent-by-someone-you-trust.vercel.app" }], destination: "https://safety-feature.vercel.app/:path*", permanent: true },
    ...Object.entries(MOVED).map(([from, to]) => ({ source: `/app/${from}`, destination: `/app/${to}`, permanent: true })),
  ],
  experimental: { inlineCss: true },
};
export default config;
