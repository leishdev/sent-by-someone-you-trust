import { defineConfig } from "@playwright/test";
const base = process.env.BASE ?? "http://localhost:4391";
export default defineConfig({
  testDir: "tests", fullyParallel: true, workers: 6, reporter: "line", timeout: 45_000, expect: { timeout: 5_000 },
  use: { baseURL: base, viewport: { width: 1280, height: 900 } },
  webServer: process.env.BASE ? undefined : { command: "npx next start -p 4391", url: base, reuseExistingServer: true },
});
