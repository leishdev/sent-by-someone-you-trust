// node scripts/look.mjs <outDir> [webkit|msedge]   Contact sheets of every screen, plus the pages at real window sizes. Prints console errors.
import { chromium, webkit } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = process.argv[2], kind = process.argv[3]; mkdirSync(out, { recursive: true });
const base = process.env.BASE ?? "http://localhost:4391";
const b = await (kind === "webkit" ? webkit.launch() : chromium.launch(kind ? { channel: kind } : {}));
const jobs = [];
const open = async (name, width, height, scale) => {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  p.on("console", (m) => m.type() === "error" && console.log(name, m.text())); p.on("pageerror", (e) => console.log(name, String(e)));
  return p;
};
const states = (name, q) => jobs.push(async () => {
  const p = await open(name, 1600, 1000, 2);
  await p.goto(`${base}/states?${q}`);
  const secs = await p.locator("main > section").all();
  for (let i = 0; i < secs.length; i++) {
    for (const li of await secs[i].locator(":scope > ul > li").all()) await li.scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    await secs[i].screenshot({ path: `${out}/${name}-${i}.png` });
  }
  await p.close();
});
const page = (name, url, width, height, full = false) => jobs.push(async () => {
  const p = await open(name, width, height, 1);
  await p.goto(base + url); await p.waitForTimeout(1100);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  await p.close();
});
if (kind) { states("en", "lang=en&size=100"); page("app", "/app/b/b2", 1440, 900); page("call", "/app/b/b3", 1366, 768); page("m", "/app/d/d0a", 375, 812); page("hub", "/", 1440, 900); }
else {
  states("en", "lang=en&size=100"); states("en130", "lang=en&size=130"); states("hi130", "lang=hi&size=130"); states("kn130", "lang=kn&size=130");
  page("hub-1440", "/", 1440, 900, true); page("hub-1366", "/", 1366, 768); page("hub-768", "/", 768, 1024, true); page("hub-375", "/", 375, 812, true);
  page("app-1440", "/app/b/b2", 1440, 900); page("app-1366", "/app/a/a2", 1366, 768); page("app-1920", "/app/b/b-handoff", 1920, 1080); page("app-768", "/app/b/b2", 768, 1024); page("app-375", "/app/b/b2", 375, 812); page("hand-375", "/app/a/a2", 375, 812);
  page("bp-1440", "/blueprint", 1440, 900, true); page("bp-375", "/blueprint", 375, 812, true);
}
await Promise.all(jobs.map((j) => j()));
await b.close();
