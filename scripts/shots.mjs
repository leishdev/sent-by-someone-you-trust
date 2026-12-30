// node scripts/shots.mjs <outDir>   One PNG per screen on /states, plus the four pages, at 390 x 844 and 1440 x 900. Env: BASE, Q (extra query).
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = process.argv[2], base = process.env.BASE ?? "http://localhost:4391", extra = process.env.Q ?? "";
const b = await chromium.launch();
const list = await b.newPage(); await list.goto(base + "/states");
const urls = [...new Set(await list.locator("main a[href^='/app/']").evaluateAll((a) => a.map((x) => x.getAttribute("href"))))]; await list.close();
const jobs = [];
for (const [w, h] of [[390, 844], [1440, 900]]) {
  mkdirSync(`${out}/${w}`, { recursive: true });
  for (const u of urls) jobs.push([w, h, u, u.split("/").pop().replace(/[?&=]/g, "_"), false]);
  for (const [u, n] of [["/", "page-home"], ["/blueprint", "page-blueprint"], ["/blueprint?view=concept", "page-blueprint-concept"], ["/states", "page-states"]]) jobs.push([w, h, u, n, true]);
}
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let j; (j = jobs.shift());) {
    const [w, h, u, n, full] = j;
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    p.on("console", (m) => m.type() === "error" && console.log(n, w, m.text()));
    await p.goto(base + u + (extra ? (u.includes("?") ? "&" : "?") + extra : "")); await p.waitForTimeout(full ? 900 : 1000);
    if (n === "page-blueprint-concept") { const t = p.getByText("With the concept", { exact: true }).first(); await t.click(); await p.waitForTimeout(400); }
    if (n === "page-states") await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300)); });
    await p.screenshot({ path: `${out}/${w}/${n}.png`, fullPage: full }); await p.close();
  }
}));
await b.close(); console.log(urls.length, "screens");
