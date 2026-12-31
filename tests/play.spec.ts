import { expect, test, type Page } from "@playwright/test";
import { STEPS, stepHref, type Scenario } from "../data/flows";
import { makeF, STRINGS } from "../lib/proto";
import type { Strings } from "../data/strings/en";
import { COMBOS, Fixed, inspect, settled } from "./inspect";

/** Every flow, played by pressing its buttons. "step>button" pairs: the step the phone must be on, then what to press there. */
const PART1 = (p: string) => `${p}-internet>rInternetBtn ${p}-bank>rBank ${p}-bank-call>endCall ${p}-1930>r1930Btn ${p}-1930-call>endCall ${p}-remove>`;
const PLAYS: Record<string, [string, Partial<Scenario>?]> = {
  "not confirmed, then Rohan's recovery": [`b1>FILE b2>callRohan b3>endCall b4>b4No b5>sendBoth b6>backToChat b7>ONWARD d0b>ONWARD d1>d1No d-money>d4Btn ${PART1("d")}rRemoveBtn d-online>rOnlineBtn d-devices>rDevicesOut d-pin>rPinBtn d-pin-entry>PIN d-tell>d3Choose d-choose>SEND d-done>c3Finish d-chats`],
  "Papa's recovery, calls fail first": ["b1>FILE b2>alreadyOpened c-internet>rInternetBtn c-bank>rBank c-bank-call>endCall c-bank-fail>tryAgain c-bank-call>endCall c-1930>r1930Btn c-1930-call>endCall c-remove>rRemoveBtn c-online>rOnlineBtn c-devices>rDevicesMine c-pin>rPinBtn c-pin-entry>PIN c-tell>sendFamily c-done>c3Finish c-chat", { help: "fail" }],
  "confirmed, asks for a photo": ["b1>FILE b2>callRohan b3>endCall b4>b4Yes b-yes>yesAsk b1"],
  "confirmed, opened anyway": ["b1>FILE b2>callRohan b3>endCall b4>b4Yes b-yes>openAnyway b-handoff"],
  "no answer, then SMS": ["b1>FILE b2>callRohan b3>endCall b-missed>smsRohan b-sms>ONWARD b-reply>smsNext b5>sendBoth b6", { call: "missed" }],
  "no signal": ["b1>FILE b-offline>okClose b1", { net: "offline" }],
  "won't uninstall, Papa": [`c0>iOpened ${PART1("c")}rStuck c-stuck>c3Finish c-chat`],
  "won't uninstall, Rohan": [`d0a>seeWhy d1>d1No d-money>d4Btn ${PART1("d")}rStuck d-stuck>c3Finish d0a>seeWhy d1>d1Yes d-yes>ok d-chats`],
  "computer file": ["b1>FILE b2>alreadyOpened c-internet>rInternetPcBtn c-bank>rBank c-bank-call>endCall c-1930>r1930Btn c-1930-call>endCall c-remove>rRemovePcBtn c-done>c3Finish c-chat", { file: "exe" }],
  "check turned off": ["c0>SWITCH c-off>turnOff c0>back b1>FILE b-handoff>alreadyOpened c-internet"],
  "unconfirmed, waits, then opened": ["b1>FILE b2>openAnyway b-wait>WAIT b-handoff>alreadyOpened c-internet"],
  "warnings fail": ["b4>b4No b5>sendBoth b-failed>tryAgain b6>backToChat b7", { send: "fail" }],
  "unusual PDF": ["b1>FILE b2>openAnyway b-handoff", { file: "pdfcode" }],
  "today": ["a1>FILE a2>ONWARD b1"],
};

for (const c of COMBOS) test(`play ${c.name}`, async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: c.w, height: c.h }); await page.emulateMedia({ reducedMotion: "reduce" });
  const t = STRINGS[c.lang], bad: string[] = [], fixed = new Fixed(); let at = "";
  page.on("console", (m) => m.type() === "error" && bad.push(`${at}: ${m.text()}`)); page.on("pageerror", (e) => bad.push(`${at}: ${e}`));
  const screen = page.locator(".stage-live .screen"), btn = (n: string) => screen.getByRole("button", { name: n }).last();
  for (const [play, [path, sc]] of Object.entries(PLAYS)) {
    const steps = path.split(" ").map((x) => x.split(">"));
    const u = stepHref(steps[0][0], sc); await page.goto(`${u}${u.includes("?") ? "&" : "?"}lang=${c.lang}&size=${c.size}`);
    await page.waitForFunction(([l, s]) => { const a = document.querySelector<HTMLElement>(".app"); return a?.lang === l && a.dataset.size === s; }, [c.lang, c.size]);
    const f = makeF(t, { file: "apk", ...sc } as Scenario);
    for (const [step, press] of steps) {
      at = `${play}, ${step}`;
      await page.waitForURL(new RegExp(`/${step}(\\?|$)`), { timeout: 9000 }).catch(() => { throw new Error(`${at}: on ${page.url()}`); });
      await expect(page, at).toHaveTitle(`${STEPS[step].title} | Sent by someone you trust`);
      if (press !== "WAIT") {
        await settled(page);
        const r = await inspect(page); bad.push(...[...r.out, ...fixed.check("main", r.main, at), ...fixed.check("head", r.head, at)].map((x) => `${at}: ${x}`));
      }
      await act(page, press, { t, f, btn, screen });
    }
  }
  expect(bad).toEqual([]);
});
type Ctx = { t: Strings; f: (k: keyof Strings, n?: number | string) => string; btn: (n: string) => ReturnType<Page["locator"]>; screen: ReturnType<Page["locator"]> };
async function act(page: Page, press: string | undefined, { t, f, btn, screen }: Ctx) {
  if (!press || press === "WAIT") return;
  if (press === "FILE") return screen.locator("[data-run] button").last().click();
  if (press === "ONWARD") return page.locator("button.underline:visible").click();
  if (press === "SWITCH") return screen.getByRole("switch").click();
  if (press === "SEND") return btn(f("d3SendN", 38)).click();
  if (press === "PIN") { for (const d of "271828") await screen.getByRole("button", { name: d, exact: true }).click(); return; }
  await btn(t[press as keyof Strings]).click();
}

// Nothing moves on without a tap, except the five-second countdown
test("no step moves on by itself", async ({ browser }) => {
  test.setTimeout(120_000);
  const base = test.info().project.use.baseURL, all = Object.keys(STEPS).filter((s) => s !== "b-wait"), bad: string[] = [];
  const ctx = await browser.newContext({ baseURL: base });
  for (let i = 0; i < all.length; i += 12) await Promise.all(all.slice(i, i + 12).map(async (s) => {
    const p = await ctx.newPage(); const u = stepHref(s, /call|b3/.test(s) ? { help: "fail", call: "missed" } : {}); await p.goto(u); await p.waitForTimeout(7000);
    if (!p.url().endsWith(u)) bad.push(`${s} went to ${p.url()}`); await p.close();
  }));
  expect(bad).toEqual([]);
});
