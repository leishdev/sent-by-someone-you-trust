// Every screen at five sizes, three languages and two text sizes. Env: BROWSER=chromium|webkit, PART=i/n, BASE. BREAK=1 breaks the layout on purpose, to show the checks catch it.
// Reports: page errors, sideways overflow, text outside or cut, and controls that can't be reached.
import { chromium, webkit } from "@playwright/test";
const base = process.env.BASE ?? "http://localhost:4391", [part, parts] = (process.env.PART ?? "0/1").split("/").map(Number);
const b = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
const l = await b.newPage(); await l.goto(base + "/states");
const urls = [...new Set(await l.locator("main a[href^='/app/']").evaluateAll((a) => a.map((x) => x.getAttribute("href"))))]; await l.close();
const jobs = [];
for (const [w, h] of [[375, 640], [390, 844], [768, 1024], [1366, 768], [1440, 900]]) for (const lang of ["en", "hi", "kn"]) for (const size of ["100", "130"]) jobs.push([w, h, lang, size]);
const mine = jobs.filter((_, i) => i % parts === part), bad = new Map(); let n = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let j; (j = mine.shift());) {
    const [w, h, lang, size] = j, c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), p = await c.newPage();
    let at = ""; const note = (m) => { const k = `${at} | ${m}`; bad.set(k, [...(bad.get(k) ?? []), `${w}/${lang}/${size}`]); };
    p.on("console", (m) => m.type() === "error" && note("console: " + m.text())); p.on("pageerror", (e) => note("error: " + e));
    for (const u of urls) {
      at = u; await p.goto(`${base}${u}${u.includes("?") ? "&" : "?"}lang=${lang}&size=${size}`, { waitUntil: "domcontentloaded" });
      await p.waitForFunction(([la, s]) => { const a = document.querySelector(".app"); return a?.lang === la && a.dataset.size === s; }, [lang, size]); if (process.env.BREAK) await p.addStyleTag({ content: ".t-body{white-space:nowrap} .call-pads{margin-bottom:-80px}" }); await p.waitForTimeout(60); n++;
      (await p.evaluate(() => {
        const out = [], s = document.querySelector(".screen"), box = s.getBoundingClientRect();
        if (document.documentElement.scrollWidth > innerWidth) out.push("page scrolls sideways");
        const scroller = (e) => { for (let x = e.parentElement; x && x !== s; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowY)) return x; };
        for (const e of s.querySelectorAll("button,[role=switch],p,h1,h2,dt,dd,li,span")) {
          if (e.closest("[inert],.sr-only,[aria-hidden=true]") || !e.textContent && e.tagName !== "BUTTON") continue;
          const r = e.getBoundingClientRect(); if (!r.width) continue; const t = (e.textContent || e.ariaLabel || "").slice(0, 34);
          if (r.right > box.right + 1.5 || r.left < box.left - 1.5) out.push(`outside: ${t}`);
          const st = getComputedStyle(e); if (st.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1 && !/truncate/.test(e.className)) out.push(`cut: ${t}`);
          const sc = scroller(e); if (!sc && (r.bottom > box.bottom + 1 || r.top < box.top - 1)) out.push(`off screen: ${t}`);
        }
        for (const e of s.querySelectorAll(".noscroll")) if (!e.closest("[inert]") && e.clientHeight < 90) out.push(`scroll area only ${e.clientHeight} tall`);
        return [...new Set(out)];
      })).forEach(note);
    }
    await c.close();
  }
}));
await b.close(); console.log(n, "views,", bad.size, "problems"); for (const [k, v] of bad) console.log(k, v.length > 6 ? `${v.length} views, e.g. ${v[0]}` : v.join(" "));
