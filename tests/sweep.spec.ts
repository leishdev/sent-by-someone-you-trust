import { expect, test } from "@playwright/test";
import { STATE_GROUPS, STEPS, stepHref } from "../data/flows";
import { COMBOS, Fixed, inspect, settled } from "./inspect";

// Every screen, six window sizes, three languages, two text sizes. BREAK=1 spoils the layout on purpose, to show the checks catch it.
const urls = [...new Set(STATE_GROUPS.flatMap((g) => g.cards.map((c) => stepHref(c.step, c.sc))))];
for (const c of COMBOS) test(`sweep ${c.name}`, async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: c.w, height: c.h }); await page.emulateMedia({ reducedMotion: "reduce" });
  const bad: string[] = [], fixed = new Fixed(); let at = "";
  page.on("console", (m) => m.type() === "error" && bad.push(`${at}: ${m.text()}`)); page.on("pageerror", (e) => bad.push(`${at}: ${e}`));
  for (const u of urls) {
    // The first screen is loaded, the rest are reached inside the app, which is how people get to them. The play-through loads many of them directly.
    at = u; if (u === urls[0]) { await page.goto(`${u}?lang=${c.lang}&size=${c.size}`); await settled(page); }
    else { await page.evaluate((x) => { history.pushState(null, "", x); dispatchEvent(new PopStateEvent("popstate")); }, u); await expect(page).toHaveTitle(`${STEPS[u.split("/")[3].split("?")[0]].title} | Sent by someone you trust`); }
    await page.waitForFunction(([l, s]) => { const a = document.querySelector<HTMLElement>(".app"); return a?.lang === l && a.dataset.size === s; }, [c.lang, c.size]);
    if (process.env.BREAK) await page.addStyleTag({ content: ".t-body{white-space:nowrap} .call-pads{margin-bottom:-80px} [data-main]{margin-bottom:-30px}" });
    await settled(page);
    const r = await inspect(page); bad.push(...[...r.out, ...fixed.check("main", r.main, u), ...fixed.check("head", r.head, u)].map((x) => `${u}: ${x}`));
  }
  expect(bad).toEqual([]);
});
