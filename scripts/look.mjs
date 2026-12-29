// node scripts/look.mjs <outDir> [set]   Quick contact sheets from /states plus the page shots.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const base = process.env.BASE ?? "http://localhost:4310";
const b = await chromium.launch();
const jobs = [];
const states = (name, q) => jobs.push(async () => {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.4 });
  await p.goto(`${base}/states?${q}`);
  for (const g of await p.locator("main > section").all()) { await g.scrollIntoViewIfNeeded(); }
  const secs = await p.locator("main > section").all();
  for (let i = 0; i < secs.length; i++) {
    for (const li of await secs[i].locator(":scope > ul > li").all()) await li.scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    await secs[i].screenshot({ path: `${out}/${name}-${i}.png` });
  }
  await p.close();
});
const page = (name, url, width, height, full = false, scale = 1) => jobs.push(async () => {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await p.goto(base + url); await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  await p.close();
});
const set = process.argv[3] ?? "all";
if (set !== "pages") {
  states("en-light", "lang=en&theme=light&size=100");
  if (set === "all") { states("en-dark-130", "lang=en&theme=dark&size=130"); states("hi-130", "lang=hi&theme=light&size=130"); states("kn-130", "lang=kn&theme=light&size=130"); }
}
if (set !== "states") {
  page("hub-1440", "/", 1440, 900, true); page("hub-1280", "/", 1280, 720); page("hub-768", "/", 768, 1024, true); page("hub-375", "/", 375, 812, true);
  page("app-1440", "/app/b/b2", 1440, 900); page("app-768", "/app/b/b2", 768, 1024, true); page("app-375", "/app/b/b2", 375, 812); page("app-390", "/app/b/b1", 390, 844);
  page("bp-1440", "/blueprint", 1440, 900, true); page("bp-1280", "/blueprint", 1280, 800, true); page("bp-375", "/blueprint", 375, 812, true);
}
await Promise.all(jobs.map((j) => j()));
await b.close();
