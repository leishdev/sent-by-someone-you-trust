import { WAIT_SECONDS } from "../data/files";
import { expect, test, type Page } from "@playwright/test";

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
const more = async (p: Page, name: string) => { const b = p.getByRole("complementary").getByRole("button", { name, exact: true }); if (await b.getAttribute("aria-expanded") === "false") await b.click(); };
const what = async (p: Page, name: string) => { await more(p, "Scenarios"); await p.getByRole("complementary").getByRole("switch", { name }).click(); };

test("A: today", async ({ page }) => {
  await page.goto("/app/a/a1");
  await tap(page, /Wedding Invitation\.apk/); await at(page, "a2");
  await expect(phone(page)).toContainText("Opened outside WhatsApp");
  await expect(page.getByRole("main")).toContainText("On Android, a general warning may appear.");
  await page.getByRole("button", { name: "See the concept" }).click(); await at(page, "b1");
});

test("B: call, not him, warn, done", async ({ page }) => {
  await page.goto("/app/b/b1");
  await tap(page, /Tap to check/); await at(page, "b2");
  await tap(page, "Call Rohan"); await at(page, "b3");
  await expect(phone(page).getByRole("timer")).toHaveText(/00:0[1-9]/);
  await tap(page, "End call"); await at(page, "b4");
  await tap(page, "No, he didn't send it"); await at(page, "b5");
  await tap(page, "Send both warnings"); await at(page, "b6");
  await tap(page, "Back to chat"); await at(page, "b7");
  await expect(phone(page)).toContainText("Deleted · reported as unsafe");
  await page.getByRole("button", { name: "See the SMS on Rohan's phone" }).click(); await at(page, "d0b");
});

test("B: SMS and reply", async ({ page }) => {
  await page.goto("/app/b/b2");
  await tap(page, "Send Rohan an SMS"); await at(page, "b-sms");
  await at(page, "b-reply"); await expect(phone(page)).toContainText("No Papa, I didn't send anything.");
  await tap(page, "Stop it spreading"); await at(page, "b5");
  await expect(phone(page)).toContainText("I checked with him by SMS");
});

test("B: missed call, remind me", async ({ page }) => {
  await page.goto("/app/b/b1"); await what(page, "Rohan doesn't pick up"); await at(page, "b3");
  await at(page, "b-missed"); await tap(page, "Remind me in 30 minutes"); await at(page, "b1");
  await expect(phone(page)).toContainText("We'll remind you at 8:35 pm");
});

test("B: yes, then a photo instead", async ({ page }) => {
  await page.goto("/app/b/b4"); await tap(page, "Yes, he sent it"); await at(page, "b-yes");
  await tap(page, "Ask for a photo or PDF"); await at(page, "b1");
  await expect(phone(page)).toContainText("Please send it as a photo or PDF");
});

test("B: an unconfirmed app waits, then hands over", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, /Open anyway/); await at(page, "b-wait");
  const t0 = Date.now(); await page.waitForURL(/b-handoff/, { timeout: 14_000 }); expect(Date.now() - t0).toBeGreaterThan(WAIT_SECONDS * 1000 - 800);
  await expect(phone(page)).toContainText("Rohan hasn't confirmed this file");
  await expect(page.getByRole("main")).toContainText("Play Protect may still block the app");
  await tap(page, /Already.opened/); await at(page, "c1");
});
test("B: Rohan confirmed it, so there is no wait", async ({ page }) => {
  await page.goto("/app/b/b-yes"); await tap(page, "Open anyway"); await at(page, "b-handoff");
  await expect(phone(page)).not.toContainText("hasn't confirmed");
});
test("B: the check can be turned off in Settings only", async ({ page }) => {
  await page.goto("/app/b/b2"); await expect(phone(page).getByRole("dialog")).not.toContainText(/turn off|trust/i);
  await page.goto("/app/c/c0"); const sw = phone(page).getByRole("switch", { name: "Check risky files" });
  await expect(sw).toHaveAttribute("aria-checked", "true"); await sw.click(); await at(page, "c-off");
  await expect(phone(page).getByRole("alertdialog")).toContainText("Files that can install apps will open without a check.");
  await tap(page, "Turn off"); await at(page, "c0"); await expect(sw).toHaveAttribute("aria-checked", "false");
  await tap(page, "Back"); await at(page, "b1"); await expect(phone(page)).toContainText("App file · not a photo or PDF"); await expect(phone(page)).not.toContainText("Tap to check");
  await tap(page, /Wedding Invitation\.apk/); await at(page, "b-handoff");
});
test("B: cancel the wait", async ({ page }) => {
  await page.goto("/app/b/b-wait"); await tap(page, "Cancel and keep it closed"); await at(page, "b1");
});

test("B: offline", async ({ page }) => {
  await page.goto("/app/b/b1?net=offline"); await tap(page, /Tap to check/); await at(page, "b-offline");
  await tap(page, "Try again"); await expect(phone(page)).toContainText("Still offline");
  await tap(page, "Try again"); await at(page, "b2");
});

test("B: warnings fail, then send", async ({ page }) => {
  await page.goto("/app/b/b5?send=fail"); await tap(page, "Send both warnings"); await at(page, "b-failed");
  await expect(phone(page).getByRole("alert")).toContainText("weren't sent");
  await tap(page, "Try again"); await at(page, "b6");
});

test("B: file types and group", async ({ page }) => {
  await page.goto("/app/b/b1");
  await more(page, "Scenarios");
  const pick = (n: string) => page.getByRole("complementary").getByRole("radio", { name: n }).click();
  const kinds: [string, string, "wait" | "sheet" | "none"][] = [
    ["Traffic challan app", "App file · not a photo or PDF", "wait"], ["Installer for a computer", "App file · not a photo or PDF", "wait"],
    ["Script", "Program file · not a document", "wait"], ["App named like a PDF", "App file, named like a PDF", "wait"],
    ["ZIP archive", "Archive file · can hide an app", "sheet"], ["Disk image", "Archive file · can hide an app", "sheet"], ["PDF with extra code", "This PDF has extra code inside", "none"],
  ];
  for (const [name, label, how] of kinds) {
    await pick(name); await at(page, "b1"); await expect(phone(page)).toContainText(label);
    if (how === "none") { await expect(phone(page)).not.toContainText("Tap to check"); continue; }
    await tap(page, /Tap to check/); await at(page, "b2");
    await expect(phone(page).getByRole("button", { name: /Open anyway/ })).toHaveText(how === "wait" ? `Open anyway (wait ${WAIT_SECONDS} s)` : "Open anyway");
  }
  await pick("Ordinary photo, PDF and video");
  await expect(phone(page)).not.toContainText("App file"); await expect(phone(page)).not.toContainText("Tap to check");
  await tap(page, "Photo: Neha's wedding card"); await at(page, "b1"); await expect(phone(page)).toContainText("Opens straight away");
  await pick("Wedding invitation app"); await what(page, "File arrives in the family group"); await at(page, "b2");
  await expect(phone(page)).toContainText("Sent by Rohan in Family");
});

test("C: first hour", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, /Already.opened/); await at(page, "c1");
  await tap(page, "I've turned both off"); await at(page, "c1b");
  await tap(page, "Call your bank"); await at(page, "c-bank"); await tap(page, "End call"); await at(page, "c2");
  await expect(phone(page)).toContainText("Today, 8:14");
  await tap(page, /Call 1930/); await at(page, "c-1930"); await tap(page, "End call"); await at(page, "c2b");
  await tap(page, "Send the SMS"); await at(page, "c2c");
  await tap(page, "Show cybercrime.gov.in"); await expect(phone(page)).toContainText("Demo only. This would open cybercrime.gov.in.");
  await tap(page, "I've reported it"); await at(page, "c3");
  await tap(page, /Share this summary/); await expect(phone(page)).toContainText("Nothing was shared");
});
test("C: from Settings", async ({ page }) => {
  await page.goto("/app/c/c0"); await tap(page, /I opened a suspicious file/); await at(page, "c1");
});
test("C: calls fail, then connect; over an hour", async ({ page }) => {
  await page.goto("/app/c/c1b?help=fail"); await tap(page, "Call your bank"); await at(page, "c-nobank");
  await expect(phone(page).getByRole("alert")).toContainText("Couldn't connect");
  await tap(page, "Try again"); await at(page, "c-bank"); await tap(page, "End call"); await at(page, "c2");
  await what(page, "More than an hour has passed"); await expect(phone(page)).toContainText("It's not too late. Keep going.");
});

test("D: money first, then the account", async ({ page }) => {
  await page.goto("/app/d/d0a"); await page.waitForTimeout(3500); await at(page, "d0a"); // waits for a tap
  await tap(page, "See why"); await at(page, "d1");
  await tap(page, "No, it wasn't me"); await at(page, "d4"); await tap(page, "Start"); await at(page, "d2");
  await tap(page, "I've turned both off"); await at(page, "d2b");
  await expect(phone(page)).toContainText("Please block my cards, UPI and net banking.");
  await tap(page, "Call your bank"); await at(page, "d-bank"); await tap(page, "End call"); await at(page, "d2c");
  await tap(page, "I've removed it"); await at(page, "d2d"); await tap(page, "It's back on"); await at(page, "d2e");
  await tap(page, "See linked devices"); await at(page, "d-devices");
  await tap(page, /Chrome on Windows/); await tap(page, "Log out"); await at(page, "d2f");
  await tap(page, "Set a PIN"); await at(page, "d-pin");
  for (const d of "271828") await phone(page).getByRole("button", { name: d, exact: true }).click();
  await at(page, "d3"); await tap(page, /Choose chats/); await at(page, "d-choose");
  await phone(page).getByRole("checkbox", { name: "Papa" }).click(); await tap(page, "Send to 37"); await at(page, "d5");
  await expect(phone(page)).toContainText("Your WhatsApp is back under your control"); await expect(phone(page)).toContainText("Watch your bank messages for a few days.");
});
test("D: the SMS has no link, yes branch", async ({ page }) => {
  await page.goto("/app/d/d0b"); await expect(phone(page).getByRole("link")).toHaveCount(0); await expect(phone(page)).not.toContainText(/http|\.com/);
  await page.getByRole("main").getByRole("button", { name: "Open WhatsApp" }).click(); await at(page, "d1");
  await tap(page, "Yes, I sent it"); await at(page, "d-yes"); await tap(page, "OK"); await at(page, "d-chats");
});
test("D: devices look normal", async ({ page }) => {
  await page.goto("/app/d/d2e?devices=normal"); await tap(page, "See linked devices"); await tap(page, "Go to the next step"); await at(page, "d2f");
});
test("D: app won't uninstall", async ({ page }) => {
  await page.goto("/app/d/d2c"); await tap(page, "It won't uninstall"); await at(page, "d-stuck"); await expect(phone(page)).toContainText("take the phone to a repair shop");
  await tap(page, "Stop here for now"); await at(page, "d5");
  await expect(phone(page)).toContainText("App still on this phone"); await expect(phone(page)).toContainText("Sending stays paused"); await expect(phone(page)).not.toContainText("back under your control");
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
  await more(page, "Language and text size"); await page.getByRole("radio", { name: "130%" }).click(); await page.reload();
  await expect(phone(page)).toHaveAttribute("data-size", "130");
});
test("phone view: full screen, controls sheet", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, baseURL: test.info().project.use.baseURL });
  await page.goto("/app/b/b1");
  const b = await page.locator(".screen").boundingBox(); expect([b?.width, b?.height]).toEqual([390, 844]);
  await page.getByRole("button", { name: "Prototype controls" }).click();
  await page.getByRole("dialog", { name: "Prototype controls" }).getByRole("button", { name: /Stop it spreading/ }).click(); await at(page, "b5");
  await page.close();
});
test("drag the sheet down to close it", async ({ page }) => {
  await page.goto("/app/b/b2"); await page.waitForTimeout(900);
  const b = (await phone(page).getByRole("dialog").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + 12); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + 60, { steps: 4 }); await page.waitForTimeout(200); await page.mouse.up(); // a pause, so this is a short drag and not a flick
  await page.waitForTimeout(500); await at(page, "b2"); expect(Math.abs((await phone(page).getByRole("dialog").boundingBox())!.y - b.y)).toBeLessThan(1);
  await page.mouse.move(b.x + b.width / 2, b.y + 12); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + 220, { steps: 6 }); await page.mouse.up();
  await at(page, "b1");
});
test("a quick flick closes the sheet", async ({ page }) => {
  await page.goto("/app/b/b2"); await page.waitForTimeout(900);
  const b = (await phone(page).getByRole("dialog").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + 12); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + 108, { steps: 2 }); await page.mouse.up();
  await at(page, "b1");
});
test("tablet: controls open in a sheet", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 }); await page.goto("/app/b/b1");
  await page.getByRole("button", { name: "Prototype controls" }).click();
  const d = page.getByRole("dialog", { name: "Prototype controls" });
  await d.getByRole("button", { name: "Scenarios" }).click(); await d.getByRole("switch", { name: "Rohan doesn't pick up" }).click(); await at(page, "b3"); await expect(d).toHaveCount(0);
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
test("375 x 640: ending a call is always on screen, and the round button covers nothing", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 640 }, baseURL: test.info().project.use.baseURL });
  for (const u of ["b/b3", "c/c-bank", "c/c-1930", "d/d-bank"]) for (const q of ["", "?size=130"]) {
    await page.goto(`/app/${u}${q}`); const e = (await phone(page).getByText("End call", { exact: true }).boundingBox())!;
    expect(e.y + e.height, u + q).toBeLessThanOrEqual(640);
  }
  await page.goto("/app/b/b1?size=100");
  for (const u of ["b/b1", "b/b2", "b/b5", "c/c1", "c/c2", "c/c0", "d/d0a", "d/d1", "d/d3", "d/d-pin"]) {
    await page.goto(`/app/${u}`); await page.waitForTimeout(900);
    const hit = await page.evaluate(() => { const r = document.querySelector("button[aria-label='Prototype controls']")!.getBoundingClientRect();
      return [...document.querySelectorAll(".screen :is(button, a)")].filter((b) => !b.closest("[inert]")).filter((b) => { const c = b.getBoundingClientRect(); return c.width && c.left < r.right && c.right > r.left && c.top < r.bottom && c.bottom > r.top; }).map((b) => b.textContent || b.ariaLabel); });
    expect(hit, u).toEqual([]);
  }
  await page.close();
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
