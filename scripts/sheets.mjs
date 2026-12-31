// node scripts/sheets.mjs <outDir>   Every screen side by side, 12 to an image. Env: BASE, W, H (default 390 x 844), Q (extra query), BROWSER, ONLY (text in the link).
import { chromium, webkit } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = process.argv[2], base = process.env.BASE ?? "http://localhost:4391", W = +(process.env.W ?? 390), H = +(process.env.H ?? 844);
mkdirSync(out, { recursive: true });
const b = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
const l = await b.newPage(); await l.goto(base + "/states");
const urls = [...new Set(await l.locator("main a[href^='/app/']").evaluateAll((a) => a.map((x) => x.getAttribute("href"))))].filter((u) => u.includes(process.env.ONLY ?? "")); await l.close();
const shots = Array(urls.length), jobs = urls.map((u, i) => [u, i]);
await Promise.all(Array.from({ length: 6 }, async () => {
  const p = await b.newPage({ viewport: { width: W, height: H }, reducedMotion: "reduce" });
  for (let j; (j = jobs.shift());) {
    const [u, i] = j;
    await p.goto(base + u + (process.env.Q ? (u.includes("?") ? "&" : "?") + process.env.Q : "")); await p.waitForFunction((q) => { const s = document.querySelector(".stage-live .screen"), w = new URLSearchParams(q); return Object.keys(s).some((k) => k.startsWith("__reactProps")) && s.lang === (w.get("lang") ?? s.lang) && s.dataset.size === (w.get("size") ?? s.dataset.size); }, process.env.Q ?? ""); await p.waitForTimeout(500);
    shots[i] = (await p.screenshot()).toString("base64");
  }
}));
const w = W > 700 ? 620 : 300, cols = W > 700 ? 3 : 6, per = W > 700 ? 6 : 12;
const s = await b.newPage({ viewport: { width: cols * (w + 12) + 12, height: 100 } });
for (let k = 0; k * per < urls.length; k++) {
  await s.setContent(`<body style="margin:12px;background:#c9c9ce;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px;font:13px sans-serif">` + urls.slice(k * per, k * per + per).map((u, i) => `<div><p style="margin:0 0 4px">${u.replace("/app/", "")}</p><img style="width:100%;display:block" src="data:image/png;base64,${shots[k * per + i]}"></div>`).join(""));
  await s.screenshot({ path: `${out}/sheet-${k + 1}.png`, fullPage: true });
}
await b.close(); console.log(urls.length, "screens");
