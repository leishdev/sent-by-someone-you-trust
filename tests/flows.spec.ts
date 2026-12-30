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
  await expect(page.getByRole("main")).toContainText("On Android, the install screen opens next, with no warning.");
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
  await at(page, "b-reply"); await expect(phone(page)).toContainText("No Papa, I didn't send anything!");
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
  await expect(phone(page)).toContainText("Please send the invitation as a photo or PDF");
});

test("B: open anyway waits 10 s, then hands over", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, /Open anyway/); await at(page, "b-wait");
  const t0 = Date.now(); await page.waitForURL(/b-handoff/, { timeout: 14_000 }); expect(Date.now() - t0).toBeGreaterThan(8500);
  await expect(phone(page)).toContainText("This file is an app, not an invitation");
  await expect(page.getByRole("main")).toContainText("Play Protect may still block the app");
  await tap(page, /Already.opened/); await at(page, "c1");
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
  for (const x of ["ZIP", "RAR", "ISO"]) { await pick(x); await expect(phone(page)).toContainText("Archive file · can hide an app"); }
  await pick("Photo, PDF, video");
  await expect(phone(page)).not.toContainText("can hide an app"); await expect(phone(page)).not.toContainText("Tap to check");
  await tap(page, /Photo:/); await at(page, "b1"); await expect(phone(page)).toContainText("Opens straight away");
  await pick("App"); await what(page, "File arrives in the family group"); await at(page, "b2");
  await expect(phone(page)).toContainText("Sent by Rohan in Family");
});

test("C: first hour", async ({ page }) => {
  await page.goto("/app/b/b2"); await tap(page, /Already.opened/); await at(page, "c1");
  await tap(page, "I've turned both off"); await at(page, "c1b");
  await tap(page, "Call your bank"); await at(page, "c-bank"); await tap(page, "End call"); await at(page, "c2");
  await expect(phone(page)).toContainText("8:14 pm today");
  await tap(page, /Call 1930/); await at(page, "c-1930"); await tap(page, "End call"); await at(page, "c2b");
  await tap(page, "Send the SMS"); await at(page, "c2c");
  await tap(page, "Show cybercrime.gov.in"); await expect(phone(page)).toContainText("Demo only. In the real app this opens cybercrime.gov.in.");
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

test("D: hacked sender to secure", async ({ page }) => {
  await page.goto("/app/d/d0a"); await at(page, "d1"); // interrupts on its own
  await tap(page, "No, it wasn't me"); await at(page, "d2");
  await tap(page, "See linked devices"); await at(page, "d-devices");
  await tap(page, /Chrome on Windows/); await tap(page, "Log out"); await at(page, "d2b");
  await expect(phone(page)).toContainText("On your Android phone, open Settings, then Apps");
  await tap(page, "I've removed it"); await at(page, "d2c");
  await tap(page, "Set a PIN"); await at(page, "d-pin");
  for (const d of "271828") await phone(page).getByRole("button", { name: d, exact: true }).click();
  await at(page, "d3"); await tap(page, "Choose chats"); await at(page, "d-choose");
  await phone(page).getByRole("checkbox", { name: "Papa" }).click(); await tap(page, "Send to 37"); await at(page, "d4");
  await tap(page, "Start the first-hour steps"); await at(page, "c1");
  await page.goto("/app/c/c3?who=rohan"); await tap(page, "Back to securing your account"); await at(page, "d5");
  await expect(phone(page)).toContainText("Your account is secure again");
});
test("D: SMS link, yes branch", async ({ page }) => {
  await page.goto("/app/d/d0b"); await tap(page, "Secure your WhatsApp"); await at(page, "d1");
  await tap(page, "Yes, I sent it"); await at(page, "d-yes"); await tap(page, "OK"); await at(page, "d-chats");
});
test("D: devices look normal", async ({ page }) => {
  await page.goto("/app/d/d2?devices=normal"); await tap(page, "See linked devices"); await tap(page, "Go to step 2"); await at(page, "d2b");
  await expect(phone(page)).toContainText("so remove that next");
});
test("D: app won't uninstall", async ({ page }) => {
  await page.goto("/app/d/d2b"); await tap(page, "It won't uninstall"); await at(page, "d-stuck"); await expect(phone(page)).toContainText("take the phone to a repair shop");
  await tap(page, "Call your bank first"); await at(page, "c1");
  await expect(phone(page).getByRole("listitem").filter({ hasText: "Warn your family" })).toBeVisible(); // not claimed as done
  await page.goto("/app/c/c3?who=rohan&entry=stuck&uninstall=fail"); await tap(page, "Back to securing your account"); await at(page, "d2c");
  await expect(phone(page)).toContainText("App still on this phone");
  await page.goto("/app/d/d-stuck?uninstall=fail"); await tap(page, "Go to the next step"); await at(page, "d2c");
  await page.goto("/app/d/d5?uninstall=fail"); await expect(phone(page)).toContainText("Sending stays paused");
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
  await more(page, "More"); await page.getByRole("radio", { name: "130%" }).click(); await page.reload();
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
