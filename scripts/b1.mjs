// B1 review shots: the screen alone at 402 x 874 @3x, and the page at real window sizes.
import { chromium, webkit } from "@playwright/test";
const base = process.env.BASE ?? "http://localhost:4391", out = "review/ios-b1/";
const safari = process.argv[2] === "webkit";
const b = await (safari ? webkit : chromium).launch();
const shot = async (name, w, h, url, scale = 1, sel) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); const p = await c.newPage();
  p.on("console", (m) => m.type() === "error" && console.log(name, m.text())); p.on("pageerror", (e) => console.log(name, String(e)));
  await p.goto(base + url); await p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished))); await p.waitForTimeout(300);
  if (sel) await p.locator(sel).screenshot({ path: `${out}${name}.png` }); else await p.screenshot({ path: `${out}${name}.png` });
  if (w >= 600) { const r = await p.locator(".device").boundingBox(); console.log(name, `phone top ${r.y.toFixed(0)}, bottom gap ${(h - r.y - r.height).toFixed(0)}, height ${r.height.toFixed(0)}`); }
  await c.close();
};
const u = "/app/b/b1";
if (safari) { await shot("webkit-1440", 1440, 900, u, 2); await shot("webkit-390", 390, 844, u, 2); await b.close(); process.exit(0); }
await Promise.all([
  shot("screen", 1440, 1100, u, 3, ".screen"), shot("kn130", 1440, 1100, u + "?lang=kn&size=130", 2, ".screen"), shot("en130", 1440, 1100, u + "?size=130", 2, ".screen"),
  shot("safe", 1440, 1100, u + "?file=safe", 2, ".screen"), shot("group", 1440, 1100, u + "?chat=family", 2, ".screen"),
  shot("device", 1440, 1100, u, 2, "main"), shot("p1366", 1366, 768, u), shot("p1440", 1440, 900, u), shot("p1920", 1920, 1080, u), shot("p768", 768, 1024, u), shot("p375", 375, 812, u, 2), shot("hub", 1440, 900, "/"),
]);
await b.close();
