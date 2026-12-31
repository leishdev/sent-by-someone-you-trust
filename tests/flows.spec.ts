import { WAIT_SECONDS } from "../data/files";
import { expect, test, type Page } from "@playwright/test";
import { inspect, settled } from "./inspect";

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
});
test.afterEach(() => expect(errors).toEqual([]));

const phone = (p: Page) => p.locator(".screen");
const tap = (p: Page, name: string | RegExp) => phone(p).getByRole("button", { name }).last().click();
const at = (p: Page, step: string) => expect(p).toHaveURL(new RegExp(`/${step}(\\?|$)`));
const panel = (p: Page) => p.getByRole("complementary");
const what = async (p: Page, name: string) => { await panel(p).getByRole("tab", { name: "Scenarios" }).click(); await panel(p).getByRole("switch", { name }).click(); };

// The play-through presses every button of every flow. These check what the screens say and the parts it doesn't reach.
test("A: today", async ({ page }) => {
  await page.goto("/app/a/a1"); await tap(page, /Wedding Invitation\.apk/); await at(page, "a2");
  await expect(phone(page)).toContainText("Opened outside WhatsApp");
});
test("B: the call shows a timer, and the file is gone at the end", async ({ page }) => {
  await page.goto("/app/b/b3"); await expect(phone(page).getByRole("timer")).toHaveText(/00:0[1-9]/);
  await page.goto("/app/b/b7"); await expect(phone(page)).toContainText("You deleted this file"); await expect(phone(page)).not.toContainText("App file");
});
test("B: the SMS waits for his reply, and the warning says how it was checked", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, "Send an SMS"); await at(page, "b-sms"); await expect(phone(page)).toContainText("Waiting for Rohan's reply");
  await page.getByRole("button", { name: "Show his reply" }).click(); await at(page, "b-reply");
  await tap(page, "Stop it spreading"); await expect(phone(page)).toContainText("I checked with him by SMS");
});
test("B: no answer, remind me", async ({ page }) => {
  await page.goto("/app/b/b1"); await what(page, "Rohan doesn't pick up"); await at(page, "b3");
  await expect(phone(page)).toContainText("No answer"); await tap(page, "End call"); await at(page, "b-missed");
  await tap(page, "Remind me in 30 minutes"); await at(page, "b1"); await expect(phone(page)).toContainText("We'll remind you at 8:35 pm");
});
test("B: yes, then a photo instead", async ({ page }) => {
  await page.goto("/app/b/b-yes"); await tap(page, "Ask for a photo or PDF"); await at(page, "b1"); await expect(phone(page)).toContainText("Please send it as a photo or PDF");
});
test("B: an unconfirmed app waits, then hands over", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, "Open anyway"); await at(page, "b-wait");
  const t0 = Date.now(); await page.waitForURL(/b-handoff/, { timeout: 14_000 }); expect(Date.now() - t0).toBeGreaterThan(WAIT_SECONDS * 1000 - 800);
  await expect(phone(page)).toContainText("Rohan hasn't confirmed this file. Don't install it.");
});
test("B: Rohan confirmed it, so there is no wait", async ({ page }) => {
  await page.goto("/app/b/b-yes"); await tap(page, "Open anyway"); await at(page, "b-handoff"); await expect(phone(page)).not.toContainText("hasn't confirmed");
});
test("B: cancel the wait", async ({ page }) => { await page.goto("/app/b/b-wait"); await tap(page, "Cancel and keep it closed"); await at(page, "b1"); });
test("B: the check can be turned off in Settings only", async ({ page }) => {
  await page.goto("/app/b/b2"); await expect(phone(page).getByRole("dialog")).not.toContainText(/turn off|trust|wait/i);
  await page.goto("/app/c/c0"); const sw = phone(page).getByRole("switch", { name: "Check risky files" });
  await expect(sw).toHaveAttribute("aria-checked", "true"); await sw.click(); await at(page, "c-off");
  await expect(phone(page).getByRole("alertdialog")).toContainText("Files that can install apps will open without a check.");
  await tap(page, "Turn off"); await at(page, "c0"); await expect(sw).toHaveAttribute("aria-checked", "false");
  await tap(page, "Back"); await at(page, "b1"); await expect(phone(page)).toContainText("App file · not a photo or PDF"); await expect(phone(page)).not.toContainText("Tap to check");
});
test("B: warnings fail", async ({ page }) => {
  await page.goto("/app/b/b5?send=fail"); await tap(page, "Send both warnings"); await at(page, "b-failed"); await expect(phone(page).getByRole("alert")).toContainText("weren't sent");
});
test("B: file types and group", async ({ page }) => {
  await page.goto("/app/b/b1"); await panel(page).getByRole("tab", { name: "Scenarios" }).click();
  const pick = (n: string) => panel(page).getByRole("radio", { name: n, exact: true }).click();
  const kinds: [string, string, boolean][] = [
    ["Traffic challan app", "App file · not a photo or PDF", true], ["Installer for a computer", "App file · not a photo or PDF", true], ["Script", "Program file · not a document", true],
    ["App named like a PDF", "App file, named like a PDF", true], ["ZIP archive", "Archive file · can hide an app", false], ["Disk image", "Archive file · can hide an app", false], ["Unusual PDF", "Unusual PDF · check before opening", false],
  ];
  for (const [name, label, waits] of kinds) {
    await pick(name); await at(page, "b1"); await expect(phone(page)).toContainText(label);
    await tap(page, /Tap to check/); await at(page, "b2"); await tap(page, "Open anyway"); await at(page, waits ? "b-wait" : "b-handoff");
  }
  await pick("Ordinary photo, PDF and video"); await expect(phone(page)).not.toContainText(/App file|Tap to check/);
  await tap(page, "Photo: Neha's wedding card"); await at(page, "b1"); await expect(phone(page)).toContainText("Opens straight away");
  await pick("Wedding invitation app"); await what(page, "File arrives in the family group"); await at(page, "b2"); await expect(phone(page)).toContainText("Sent by Rohan in Family");
});

test("C: way in from Settings, failed call, over an hour", async ({ page }) => {
  await page.goto("/app/c/c0"); await tap(page, /I opened a suspicious file/); await at(page, "c-internet");
  await page.goto("/app/c/c-bank?help=fail"); await tap(page, "Call your bank"); await expect(phone(page)).toContainText("Not connected"); await tap(page, "End call"); await at(page, "c-bank-fail");
  await expect(phone(page).getByRole("alert")).toContainText("Couldn't connect. Try again, or call from another phone.");
  await what(page, "More than an hour has passed"); await expect(phone(page)).toContainText("It's not too late");
});
test("the same recovery for both, with the right differences", async ({ page }) => {
  await page.goto("/app/c/c-devices"); await expect(phone(page)).toContainText("Papa's computer"); await expect(phone(page)).not.toContainText("Chrome on Windows");
  await page.goto("/app/d/d-devices"); await expect(phone(page)).toContainText("Chrome on Windows");
  await page.goto("/app/c/c-tell"); await expect(phone(page)).toContainText("from Rohan or from me");
  await page.goto("/app/c/c-1930"); await expect(phone(page)).toContainText("Today, 8:14"); await page.goto("/app/d/d-1930"); await expect(phone(page)).toContainText("Today, 7:55");
  for (const p of ["c/c", "d/d"]) { await page.goto(`/app/${p}-stuck`); await expect(phone(page)).toContainText("Your phone still needs fixing"); await expect(phone(page)).not.toContainText("under your control"); }
  await page.goto("/app/c/c-remove?file=exe"); await expect(phone(page)).toContainText("Have the computer checked"); await expect(phone(page)).not.toContainText(/uninstall|Settings/);
});
test("D: leaving someone out, no link in the SMS", async ({ page }) => {
  await page.goto("/app/d/d-choose"); await phone(page).getByRole("checkbox", { name: "Papa" }).click(); await tap(page, "Send to 37"); await at(page, "d-done");
  await page.goto("/app/d/d0b"); await expect(phone(page).getByRole("link")).toHaveCount(0); await expect(phone(page)).not.toContainText(/http|\.com/);
});
test("old addresses lead to the new steps, unknown ones to the 404 page", async ({ page, request }) => {
  for (const [from, to] of [["/app/c/c1", "c-internet"], ["/app/c/c1b", "c-bank"], ["/app/d/d2c", "d-remove"], ["/app/d/d5", "d-done"]]) { await page.goto(from); await at(page, to); }
  expect((await request.get("/app/b/nothing")).status()).toBe(404); await page.goto("/nothing"); expect(errors).toHaveLength(1); errors = []; // the browser reports the 404 itself
  await expect(page.locator("body")).toContainText("This page doesn't exist.");
  await page.getByRole("link", { name: "Go to the home page" }).click(); await expect(page).toHaveURL(/\/$/);
});
test("the side panel never moves", async ({ page }) => {
  const box = () => panel(page).getByRole("tablist").boundingBox();
  await page.goto("/app/b/b1"); await expect(page).toHaveTitle(/File type/); const first = await box();
  for (const u of ["b/b-sms", "b/b7", "c/c-1930", "d/d1", "a/a2"]) { await page.goto(`/app/${u}`); expect(await box(), u).toEqual(first); }
  await panel(page).getByRole("tab", { name: "Scenarios" }).click(); expect(await box()).toEqual(first);
});
test("the phone is there without any script, with nothing sliced", async ({ browser }) => {
  const base = test.info().project.use.baseURL;
  const off = await browser.newContext({ javaScriptEnabled: false, baseURL: base }); const p = await off.newPage(); await p.goto("/");
  await expect(p.locator(".device")).toBeVisible(); await expect(p.getByText("Tap to check before opening")).toBeVisible(); await off.close();
  // The page's own files never arrive, only the HTML and the styles
  const slow = await browser.newContext({ viewport: { width: 375, height: 640 }, baseURL: base }); const q = await slow.newPage();
  await q.route("**/*.js*", (r) => r.abort());
  for (const u of ["a/a1", "b/b1", "b/b7", "b/b1?chat=family"]) {
    await q.goto(`/app/${u}`); await q.evaluate(() => document.fonts.ready.then(() => 0));
    expect((await inspect(q)).out.filter((x) => x.startsWith("sliced")), u).toEqual([]);
  }
  await slow.close();
});

test("keyboard: sheet traps focus, Escape closes it", async ({ page }) => {
  await page.goto("/app/b/b1");
  await phone(page).getByRole("button", { name: /Tap to check/ }).focus(); await page.keyboard.press("Enter"); await at(page, "b2"); await expect(phone(page).getByRole("dialog")).toBeFocused();
  for (let i = 0; i < 8; i++) { await page.keyboard.press("Tab"); expect(await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"))).toBe(true); }
  await page.keyboard.press("Escape"); await at(page, "b1");
  await expect(phone(page).getByRole("dialog")).toHaveCount(0);
});
test("phone never moves or tilts", async ({ page }) => {
  await page.goto("/app/b/b1"); await page.waitForTimeout(900);
  const box = () => page.locator(".device").boundingBox();
  const before = await box(); await page.mouse.move(5, 5); await page.mouse.move(400, 300); await page.locator(".screen").hover(); await page.waitForTimeout(500);
  expect(await box()).toEqual(before); expect(await page.locator(".device").evaluate((e) => getComputedStyle(e).transform)).toBe("none");
});
test("back button follows the flow, settings persist", async ({ page }) => {
  await page.goto("/app/b/b1"); await tap(page, /Tap to check/); await at(page, "b2"); await page.goBack(); await at(page, "b1");
  await panel(page).getByRole("tab", { name: "Scenarios" }).click(); await page.getByRole("radio", { name: "130%" }).click(); await page.reload();
  await expect(phone(page)).toHaveAttribute("data-size", "130");
});
test("phone view: full screen, controls sheet", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, baseURL: test.info().project.use.baseURL });
  await page.goto("/app/b/b1");
  const b = await page.locator(".screen").boundingBox(); expect([b?.width, b?.height]).toEqual([390, 788]); // the bar takes the last 56;
  await page.locator(".bar").getByRole("button", { name: /controls/i }).click();
  await page.getByRole("dialog", { name: "Prototype controls" }).getByRole("button", { name: /Stop it spreading/ }).click(); await at(page, "b5");
  await page.close();
});
/** A finger takes a few frames to move, so the pull does too */
const pull = async (page: Page, by: number, steps: number, hold = 0) => {
  const b = (await phone(page).getByRole("dialog").boundingBox())!, x = b.x + b.width / 2;
  await page.mouse.move(x, b.y + 12); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x, b.y + 12 + (by * i) / steps); await page.waitForTimeout(20); }
  await page.waitForTimeout(hold); await page.mouse.up();
};
test("drag the sheet down to close it", async ({ page }) => {
  await page.goto("/app/b/b2"); await settled(page); const y = async () => (await phone(page).getByRole("dialog").boundingBox())!.y, top = await y();
  await pull(page, 48, 4, 200); // a pause, so this is a short drag and not a flick
  await expect.poll(async () => Math.abs((await y()) - top)).toBeLessThan(1); await at(page, "b2");
  await pull(page, 208, 10); await at(page, "b1");
});
test("a quick flick closes the sheet", async ({ page }) => {
  await page.goto("/app/b/b2"); await settled(page);
  // Played inside the page, 16 ms a step on the events' own clock, so the speed is a finger's and not the test machine's
  await page.evaluate(async () => {
    const h = document.querySelector("[role=dialog] h2")!, r = h.getBoundingClientRect(), x = r.left + 20;
    let clock = performance.now();
    const send = (type: string, y: number) => { const e = new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1 }); Object.defineProperty(e, "timeStamp", { value: (clock += 16) }); (type === "pointerdown" ? h : window).dispatchEvent(e); };
    const frame = () => new Promise((go) => requestAnimationFrame(go));
    send("pointerdown", r.top); await frame();
    for (let i = 1; i <= 5; i++) { send("pointermove", r.top + i * 18); await frame(); }
    send("pointerup", r.top + 90);
  });
  await at(page, "b1");
});
test("tablet: controls open in a sheet", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 }); await page.goto("/app/b/b1");
  await page.locator(".bar").getByRole("button", { name: /controls/i }).click();
  const d = page.getByRole("dialog", { name: "Prototype controls" });
  await d.getByRole("tab", { name: "Scenarios" }).click(); await d.getByRole("switch", { name: "Rohan doesn't pick up" }).click(); await at(page, "b3"); await expect(d).toHaveCount(0);
});

test("home: the wheel and a finger scroll the page over the phone", async ({ browser }) => {
  const base = test.info().project.use.baseURL;
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, baseURL: base, hasTouch: true }); const page = await ctx.newPage();
    await page.goto("/"); await page.waitForTimeout(700);
    const b = (await page.locator(".device").boundingBox())!; const x = b.x + b.width / 2, y = Math.min(height - 60, b.y + b.height / 2);
    await page.mouse.move(x, y); await page.mouse.wheel(0, 400); await page.waitForTimeout(400);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(200);
    if (browser.browserType().name() === "chromium") {
      await page.evaluate(() => scrollTo(0, 0)); const cdp = await ctx.newCDPSession(page);
      const finger = (type: "touchStart" | "touchMove" | "touchEnd", yy = 0) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: yy }] });
      await finger("touchStart", y); for (let i = 1; i <= 12; i++) { await finger("touchMove", y - i * 25); await page.waitForTimeout(16); } await finger("touchEnd"); await page.waitForTimeout(300);
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(150);
    }
    await ctx.close();
  }
});
test("messages from the prototype never cover a control", async ({ page }) => {
  await page.goto("/app/b/b1"); await phone(page).getByRole("button", { name: "Camera" }).click();
  const t = (await phone(page).getByText("Not part of this demo").boundingBox())!;
  for (const b of await phone(page).getByRole("button").all()) { const c = await b.boundingBox(); if (c) expect(c.y >= t.y + t.height - 1 || c.y + c.height <= t.y || c.x + c.width <= t.x || c.x >= t.x + t.width).toBe(true); }
});
test("no service worker is left behind", async ({ page }) => {
  await page.goto("/"); await page.evaluate(() => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  await page.goto("/app/b/b1"); await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});
