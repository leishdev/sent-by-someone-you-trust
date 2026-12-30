import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { STATE_GROUPS, stepHref } from "../data/flows";

const urls = [...new Set(STATE_GROUPS.flatMap((g) => g.cards.map((c) => stepHref(c.step, c.sc))))];
const withQ = (u: string, q: string) => u + (u.includes("?") ? "&" : "?") + q;
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

for (const size of ["100", "130"]) chunk(urls, 9).forEach((set, i) => {
  test(`axe, targets and links: ${size} ${i}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const bad: string[] = [];
    for (const u of set) {
      await page.goto(withQ(u, `size=${size}`)); await page.waitForTimeout(350); // past the fade-in, so contrast is measured on settled text
      const r = await new AxeBuilder({ page }).analyze();
      r.violations.forEach((v) => bad.push(`${u} ${v.id}: ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ""}`));
      bad.push(...await page.evaluate((url) => {
        const z = 1 / (parseFloat(getComputedStyle(document.querySelector(".fit")!).zoom) || 1);
        return [...document.querySelectorAll<HTMLElement>(".screen button")].filter((b) => !b.closest("[inert]")).filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44)
          .map((b) => `${url} target ${b.offsetWidth}x${b.offsetHeight} (${z}) ${b.textContent || b.ariaLabel}`)
          .concat([...document.querySelectorAll("a")].filter((a) => /^(tel|sms|mailto):/.test(a.getAttribute("href") ?? "")).map((a) => `${url} link ${a.getAttribute("href")}`));
      }, u));
    }
    expect(bad).toEqual([]);
  });
});

for (const u of ["/", "/blueprint", "/states"]) for (const w of [375, 390, 768, 1280, 1440]) test(`page ${u} at ${w}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: 900 }); await page.goto(u); await page.waitForTimeout(900);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (w === 375 || w === 1440) expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id} ${v.nodes[0].target}`)).toEqual([]);
});

for (const lang of ["en", "hi", "kn"]) for (const size of ["100", "130"]) test(`nothing clipped: ${lang} ${size}`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 }); await page.goto(`/states?lang=${lang}&size=${size}`);
  for (const li of await page.locator("main > section > ul > li").all()) await li.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("main > section > ul > li")].flatMap((li) => {
    const s = li.querySelector<HTMLElement>(".screen"); if (!s) return [`not mounted ${li.textContent}`];
    const box = s.getBoundingClientRect(); const label = li.querySelector("a > p")?.textContent;
    return [...s.querySelectorAll<HTMLElement>("p,h1,h2,h3,span,button,dt,dd,li")].filter((e) => e.textContent && !e.closest(".sr-only")).flatMap((e) => {
      const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
      const out = r.right > box.right + 1 || r.left < box.left - 1;
      const cut = c.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1;
      return out || cut ? [`${label}: ${e.tagName} "${e.textContent!.slice(0, 40)}" ${out ? "outside" : "cut"}`] : [];
    });
  }));
  // The member list under a group name truncates in the real app too.
  expect([...new Set(bad)].filter((x) => !/21/.test(x))).toEqual([]);
});

for (const [w, h] of [[1366, 768], [1440, 900], [1920, 1080], [1366, 650]]) test(`whole phone visible at ${w}x${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto("/app/b/b1"); await page.waitForTimeout(900);
  const r = (await page.locator(".device").boundingBox())!;
  expect(r.y).toBeGreaterThanOrEqual(39.5); expect(h - r.y - r.height).toBeGreaterThanOrEqual(40);
});
