// Mobile Lighthouse, one page at a time so runs don't slow each other down.
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { chromium } from "@playwright/test";
const base = process.env.BASE ?? "http://localhost:4391";
const chrome = await launch({ chromePath: process.env.CHROME_PATH ?? chromium.executablePath(), chromeFlags: ["--headless=new"] });
for (const u of (process.argv[2] ?? "/,/app/b/b1,/blueprint,/states").split(",")) {
  const { lhr } = await lighthouse(base + u, { port: chrome.port, output: "json", logLevel: "error" });
  console.log(u, Object.values(lhr.categories).map((c) => `${c.title} ${Math.round(c.score * 100)}`).join(" | "));
  for (const c of Object.values(lhr.categories)) if (c.id !== "performance") for (const r of c.auditRefs) { const a = lhr.audits[r.id]; if (r.weight && a.score !== null && a.score < 1) console.log("   fail", a.id, "-", a.title, JSON.stringify(a.details?.items?.[0] ?? "").slice(0, 200)); }
  console.log("   LCP", lhr.audits["largest-contentful-paint"].displayValue, "TBT", lhr.audits["total-blocking-time"].displayValue, "CLS", lhr.audits["cumulative-layout-shift"].displayValue);
}
try { chrome.kill(); } catch { /* temp folder lock on Windows */ }
process.exit(0);
