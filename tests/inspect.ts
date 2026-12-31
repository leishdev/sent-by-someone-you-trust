import type { Page } from "@playwright/test";

/** Looks at one settled screen and lists everything that is wrong with it. Used by the sweep and by the play-through. */
export async function settled(page: Page) {
  await page.waitForFunction(() => { const e = document.querySelector(".stage-live .screen"); return !!e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }); // the page is live
  await page.evaluate(() => document.fonts.ready.then(() => 0));
  await page.waitForFunction(() => document.querySelectorAll("[data-base]").length === 1 && !document.getAnimations().some((a) => a.playState === "running" && !(a.effect as KeyframeEffect)?.getComputedTiming().iterations?.toString().includes("Infinity")));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
export const inspect = (page: Page) => page.evaluate(() => {
  const out: string[] = [], s = document.querySelector<HTMLElement>(".stage-live .screen")!, box = s.getBoundingClientRect();
  const name = (e: Element) => (e.textContent || e.getAttribute("aria-label") || e.tagName).slice(0, 34);
  const shown = (e: Element) => !e.closest("[inert],.sr-only,[aria-hidden=true]");
  if (document.documentElement.scrollWidth > innerWidth) out.push("page scrolls sideways");
  type R = { l: number; t: number; r: number; b: number };
  const scroller = (e: Element) => { for (let x = e.parentElement; x && x !== s; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowY)) return x; };
  // What can be seen of an element, after its scroll area has cut it
  const seen = (e: Element): R | null => { const r = e.getBoundingClientRect(), c = scroller(e)?.getBoundingClientRect() ?? box; const v = { l: Math.max(r.left, c.left), t: Math.max(r.top, c.top), r: Math.min(r.right, c.right), b: Math.min(r.bottom, c.bottom) }; return v.r - v.l > 1 && v.b - v.t > 1 ? v : null; };

  const controls = [...s.querySelectorAll("button"), ...document.querySelectorAll(".bar button")].filter(shown).filter((e) => (e as HTMLElement).offsetParent);
  const rects = controls.map((e) => ({ e, r: e.closest(".bar") ? (({ left: l, top: t, right: r, bottom: b }) => ({ l, t, r, b }))(e.getBoundingClientRect()) : seen(e) })).filter((x): x is { e: Element; r: R } => !!x.r);
  rects.forEach((a, i) => rects.slice(i + 1).forEach((b) => {
    if (a.e.closest(".under") || b.e.closest(".under")) return; // chat rows pass under WhatsApp's own tab bar
    if (Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l) > 1 && Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t) > 1) out.push(`overlap: ${name(a.e)} / ${name(b.e)}`);
  }));
  for (const e of controls) { const r = e.getBoundingClientRect(); if (e.closest(".bar") ? r.bottom > innerHeight + 1 || r.right > innerWidth : !scroller(e) && (r.bottom > box.bottom + 1 || r.top < box.top - 1)) out.push(`button cut off: ${name(e)}`); }

  for (const e of s.querySelectorAll<HTMLElement>("button,p,h1,h2,dt,dd,li,span")) {
    if (!shown(e) || !e.textContent) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > box.right + 1.5 || r.left < box.left - 1.5) out.push(`outside: ${name(e)}`);
    if (getComputedStyle(e).overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1 && !/truncate/.test(e.className)) out.push(`cut: ${name(e)}`);
    if (!scroller(e) && (r.bottom > box.bottom + 1 || r.top < box.top - 1)) out.push(`off screen: ${name(e)}`);
  }
  for (const e of s.querySelectorAll<HTMLElement>(".noscroll")) if (shown(e) && e.clientHeight < 90 && e.scrollHeight > e.clientHeight + 1) out.push(`scroll area only ${e.clientHeight} tall`);
  // The chat opens with whole messages only
  const chat = s.querySelector<HTMLElement>(".chat-scroll > div");
  if (chat) {
    const z = box.width / s.offsetWidth, edge = parseFloat(getComputedStyle(chat).paddingTop) * z + box.top;
    [...chat.children].flatMap((e) => (e.hasAttribute("data-run") ? [...e.children] : [e])).forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom > box.top + 2 && r.top < edge - 2) out.push(`sliced by the top bar: ${name(e)}`); });
  }
  const cap = document.querySelector<HTMLElement>(".bar .caption span"); if (cap?.offsetParent && cap.offsetHeight > 37) out.push("caption over two lines");
  const main = s.querySelector("[data-main]"), h = main && s.querySelector("h1.t-title");
  const z = box.width / s.offsetWidth;
  return { out: [...new Set(out)], main: main ? Math.round((box.bottom - main.getBoundingClientRect().bottom) / z) : null, head: h ? Math.round((h.getBoundingClientRect().top - box.top) / z) : null };
});

export const SIZES = [[375, 640], [390, 844], [768, 1024], [1366, 768], [1440, 900], [1920, 1080]] as const;
export const COMBOS = SIZES.flatMap(([w, h]) => (["en", "hi", "kn"] as const).flatMap((lang) => (["100", "130"] as const).map((size) => ({ w, h, lang, size, name: `${w}x${h} ${lang} ${size}` }))));
/** The main button and the heading must be at one height on every screen of a combination */
export class Fixed {
  private at: Record<string, [number, string]> = {};
  check(kind: "main" | "head", v: number | null, step: string) {
    if (v === null) return [];
    const [first, where] = (this.at[kind] ??= [v, step]);
    return Math.abs(first - v) > 1 ? [`${kind} at ${v}, but ${first} on ${where}`] : [];
  }
}
