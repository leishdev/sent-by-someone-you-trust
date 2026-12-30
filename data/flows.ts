import { SENT, type FileKind } from "./files";

export type FlowId = "a" | "b" | "c" | "d";
export interface Scenario {
  file: FileKind;
  chat: "rohan" | "family";
  /** Settings > Privacy > Check risky files */
  check: "on" | "off";
  call: "answers" | "missed";
  net: "online" | "offline";
  send: "ok" | "fail";
  help: "ok" | "fail";
  timer: "normal" | "over";
  devices: "unknown" | "normal";
  uninstall: "ok" | "fail";
  via: "call" | "sms";
  /** yes: asked for a photo instead. confirmed: Rohan did send it, and it was opened */
  asked: "no" | "yes" | "confirmed";
}
export const DEFAULTS: Scenario = {
  file: "apk", chat: "rohan", check: "on", call: "answers", net: "online", send: "ok",
  help: "ok", timer: "normal", devices: "unknown", uninstall: "ok", via: "call", asked: "no",
};

export const FLOWS: Record<FlowId, { name: string; line: string; start: string }> = {
  a: { name: "Today", line: "What happens now when a hacked relative sends an app file.", start: "a1" },
  b: { name: "Check with them first", line: "The file says what it is, and one call settles it.", start: "b1" },
  c: { name: "I opened it", line: "Five steps for the first hour, one at a time.", start: "c1" },
  d: { name: "The hacked sender", line: "Rohan protects his money, gets his account back and warns people.", start: "d0a" },
};

/** Main steps appear in order in the step list, side steps under "Side screens". `why` is the line under the phone. */
export interface StepInfo { flow: FlowId; title: string; side?: boolean; time: string; why: string }
export const STEPS: Record<string, StepInfo> = {
  a1: { flow: "a", title: "The file arrives", time: "8:02", why: "The file looks like any other. The three letters that matter are the smallest thing on it." },
  a2: { flow: "a", title: "Android takes over", time: "8:03", why: "On Android, a general warning may appear. It doesn't say this isn't an invitation, or suggest checking with Rohan." },

  b1: { flow: "b", title: "File type comes first", time: "8:02", why: "The label sits above the name, because the name is the part a scammer writes." },
  b2: { flow: "b", title: "Check sheet", time: "8:03", why: "Calling Rohan is the easy button. Opening the file stays possible, but it is the quiet choice." },
  b3: { flow: "b", title: "Call Rohan", time: "8:04", why: "A normal phone call, because whoever has his WhatsApp could answer there." },
  b4: { flow: "b", title: "Did Rohan send it?", time: "8:05", why: "One question right after the call, while the answer is fresh." },
  b5: { flow: "b", title: "Stop it spreading", time: "8:05", why: "Both messages are written already, and they blame the hack, so nobody has to accuse Rohan." },
  b6: { flow: "b", title: "Warnings sent", time: "8:06", why: "It says who the warning went to. It can't say who has read it." },
  b7: { flow: "b", title: "Back in the chat", time: "8:06", why: "The file is gone from the chat, so nobody opens it by mistake tomorrow." },
  "b-missed": { flow: "b", title: "Rohan didn't pick up", side: true, time: "8:05", why: "No answer isn't a yes. The file stays closed until someone hears from him." },
  "b-sms": { flow: "b", title: "SMS sent, waiting", side: true, time: "8:05", why: "SMS reaches Rohan's phone without going through the hacked account." },
  "b-reply": { flow: "b", title: "Rohan replies", side: true, time: "8:07", why: "His own words settle it, and lead straight to warning the others." },
  "b-yes": { flow: "b", title: "Rohan did send it", side: true, time: "8:05", why: "He confirmed it, so there is no wait. People pass files on without knowing what they are." },
  "b-offline": { flow: "b", title: "You're offline", side: true, time: "8:03", why: "With no signal there is no way to check, so the file waits too." },
  "b-wait": { flow: "b", title: "Open anyway, with a wait", side: true, time: "8:05", why: "Five seconds is long enough to change your mind, and only unconfirmed files have to wait." },
  "b-handoff": { flow: "b", title: "Opened anyway", side: true, time: "8:05", why: "On Android, the install screen opens next. Play Protect may still block the app." },
  "b-failed": { flow: "b", title: "Warnings didn't send", side: true, time: "8:06", why: "The messages are kept, so trying again is one tap." },

  c0: { flow: "c", title: "Way in from Settings", time: "8:15", why: "Help has to be findable after the chat is closed. The check can be switched off here, and only here." },
  c1: { flow: "c", title: "Act now", time: "8:16", why: "Internet first. It cuts the app off while phone calls keep working." },
  c1b: { flow: "c", title: "Call your bank", time: "8:17", why: "The bank can stop money leaving, so it comes before the police helpline." },
  "c-bank": { flow: "c", title: "On the call with the bank", side: true, time: "8:18", why: "One sentence to read out, because it is hard to explain when you're frightened." },
  c2: { flow: "c", title: "Call 1930", time: "8:28", why: "The details 1930 needs are filled in from the chat, so nobody has to go and look for them." },
  "c-1930": { flow: "c", title: "On the call with 1930", side: true, time: "8:28", why: "The same details stay on screen during the call." },
  c2b: { flow: "c", title: "Warn your family", time: "8:29", why: "The internet is off, so the warning goes by SMS." },
  c2c: { flow: "c", title: "Report it online", time: "8:32", why: "The online report comes last, because it is the only step that can wait." },
  c3: { flow: "c", title: "All done", time: "8:37", why: "Times are kept, because the bank and 1930 will ask when things happened." },
  "c-off": { flow: "c", title: "Turn the check off", side: true, time: "8:15", why: "It asks once and says what changes. The warning sheet never offers this, so a caller can't talk someone into it there." },
  "c-nobank": { flow: "c", title: "Bank call didn't connect", side: true, time: "8:18", why: "The step stays open, with another way to call." },
  "c-no1930": { flow: "c", title: "1930 call didn't connect", side: true, time: "8:28", why: "The step stays open, with another way to call." },

  d0a: { flow: "d", title: "Sending is paused", time: "8:04", why: "38 files in one minute isn't how a person sends. It waits here until Rohan taps." },
  d0b: { flow: "d", title: "SMS from Papa", time: "8:06", why: "No link, because a security link in a text is what a scam looks like. Rohan opens WhatsApp himself." },
  d1: { flow: "d", title: "Was this you?", time: "8:06", why: "A question, because it could have been him. It shows what was sent, so he can tell." },
  d4: { flow: "d", title: "Money comes first", time: "8:06", why: "A hacked account can be recovered later. Money is much harder to get back." },
  d2: { flow: "d", title: "Turn off the internet", time: "8:07", why: "This cuts off the app that sent the files, before anything else." },
  d2b: { flow: "d", title: "Call the bank", time: "8:07", why: "Phone calls work without the internet, so this can come second." },
  "d-bank": { flow: "d", title: "On the call with the bank", side: true, time: "8:08", why: "One sentence to read out, with the time the app was installed." },
  d2c: { flow: "d", title: "Remove the app", time: "8:12", why: "The app goes before the internet comes back. Otherwise it would start sending again." },
  "d-stuck": { flow: "d", title: "The app won't uninstall", side: true, time: "8:13", why: "The remaining steps need the internet, which isn't safe while the app is there. So it stops here." },
  d2d: { flow: "d", title: "Internet back on", time: "8:13", why: "The last three steps can't work offline, so this is a step of its own." },
  d2e: { flow: "d", title: "Log out the device", time: "8:14", why: "The other device could still be reading his messages." },
  "d-devices": { flow: "d", title: "Linked devices", side: true, time: "8:14", why: "WhatsApp's own list. Rohan only has to spot the one that isn't his." },
  d2f: { flow: "d", title: "Two-step verification", time: "8:15", why: "Without a PIN, someone could take the account again." },
  "d-pin": { flow: "d", title: "Choose a PIN", side: true, time: "8:15", why: "The digits are never kept in this demo. Only how many were typed." },
  d3: { flow: "d", title: "Tell people", time: "8:16", why: "Everyone who got the file gets the correction, from the same account." },
  "d-choose": { flow: "d", title: "Choose chats", side: true, time: "8:16", why: "All 38 start ticked, so leaving someone out is a choice." },
  d5: { flow: "d", title: "Back in control", time: "8:17", why: "It says what was done. It doesn't promise that everything is safe." },
  "d-yes": { flow: "d", title: "Yes, I sent it", side: true, time: "8:07", why: "WhatsApp believes him. It explains once and gets out of the way." },
  "d-chats": { flow: "d", title: "Back to chats", side: true, time: "8:17", why: "Sending works again, and nothing else has changed." },
};
export const flowOf = (step: string): FlowId => STEPS[step]?.flow ?? "b";

/** Steps the phone can't lead on from by itself: the way on sits beside the phone. */
export const ONWARD: Record<string, { label: string; step: string }> = {
  a2: { label: "See the concept", step: "b1" },
  b7: { label: "See the SMS on Rohan's phone", step: "d0b" },
  d0b: { label: "Open WhatsApp", step: "d1" },
};
/** The line under the phone, where the scenario changes what is true. */
export const why = (step: string, sc: Scenario) => {
  const g = SENT[sc.file].group;
  if (step === "b1") {
    if (g === "plain") return "Ordinary photos, videos and PDFs open as they always have.";
    if (g === "pdfcode") return "A label and nothing more. Plenty of honest PDFs have code inside, such as forms.";
    if (sc.check === "off") return "The check is off, so the file opens on the first tap. The label stays.";
    if (g === "disguised") return "The name ends twice. The label reads the real type, which is an app.";
  }
  if (step === "b2" && g === "archive") return "No wait here. People send zip files for work every day.";
  if (step === "b-handoff" && g === "archive") return "The archive opens next. Nothing is installed until someone opens a file inside it.";
  if (step === "b-handoff" && (sc.file === "exe" || sc.file === "vbs")) return "A phone can't run this file. The danger starts if it is opened on a computer.";
  return STEPS[step].why;
};

/** Scenario switches in the prototype controls. Turning one on jumps to where it shows. */
export interface Toggle { flow: FlowId; key: keyof Scenario; on: string; label: string; jump: string }
export const TOGGLES: Toggle[] = [
  { flow: "b", key: "check", on: "off", label: "The check is turned off", jump: "b1" },
  { flow: "b", key: "chat", on: "family", label: "File arrives in the family group", jump: "b2" },
  { flow: "b", key: "call", on: "missed", label: "Rohan doesn't pick up", jump: "b3" },
  { flow: "b", key: "net", on: "offline", label: "Papa is offline", jump: "b-offline" },
  { flow: "b", key: "send", on: "fail", label: "Warnings fail to send", jump: "b5" },
  { flow: "c", key: "help", on: "fail", label: "Calls don't connect", jump: "c1b" },
  { flow: "c", key: "timer", on: "over", label: "More than an hour has passed", jump: "c2" },
  { flow: "d", key: "devices", on: "normal", label: "Linked devices look normal", jump: "d-devices" },
  { flow: "d", key: "uninstall", on: "fail", label: "The app won't uninstall", jump: "d-stuck" },
];
export const FILES = (Object.keys(SENT) as FileKind[]).map((id) => ({ id, label: SENT[id].pick }));

/** Everything on /states, one group per flow */
export interface StateCard { step: string; label?: string; sc?: Partial<Scenario> }
export const STATE_GROUPS: { flow: FlowId; cards: StateCard[] }[] = [
  { flow: "a", cards: [{ step: "a1" }, { step: "a2" }] },
  { flow: "b", cards: [
    { step: "b1" }, { step: "b2" }, { step: "b3" }, { step: "b4" }, { step: "b5" }, { step: "b6" }, { step: "b7" },
    { step: "b-missed", sc: { call: "missed" } }, { step: "b-sms" }, { step: "b-reply" }, { step: "b-yes" },
    { step: "b-offline", sc: { net: "offline" } }, { step: "b-wait" }, { step: "b-handoff" }, { step: "b-failed" },
    { step: "b1", label: "In the family group", sc: { chat: "family" } }, { step: "b2", label: "Check sheet in a group", sc: { chat: "family" } },
    { step: "b1", label: "Traffic challan app", sc: { file: "challan" } },
    { step: "b1", label: "Installer for a computer", sc: { file: "exe" } }, { step: "b2", label: "Check sheet, installer", sc: { file: "exe" } },
    { step: "b1", label: "Script", sc: { file: "vbs" } }, { step: "b2", label: "Check sheet, script", sc: { file: "vbs" } },
    { step: "b1", label: "App named like a PDF", sc: { file: "disguised" } }, { step: "b2", label: "Check sheet, disguised app", sc: { file: "disguised" } },
    { step: "b1", label: "ZIP archive", sc: { file: "zip" } }, { step: "b2", label: "Check sheet, archive", sc: { file: "zip" } },
    { step: "b1", label: "Disk image", sc: { file: "iso" } },
    { step: "b1", label: "PDF with extra code", sc: { file: "pdfcode" } }, { step: "b1", label: "Ordinary photo, PDF and video", sc: { file: "safe" } },
    { step: "b1", label: "The check is turned off", sc: { check: "off" } },
  ] },
  { flow: "c", cards: [
    { step: "c0" }, { step: "c1" }, { step: "c1b" }, { step: "c-bank" }, { step: "c2" }, { step: "c-1930" }, { step: "c2b" }, { step: "c2c" }, { step: "c3" },
    { step: "c-nobank" }, { step: "c-no1930" }, { step: "c2", label: "More than an hour has passed", sc: { timer: "over" } }, { step: "c-off" },
  ] },
  { flow: "d", cards: [
    { step: "d0a" }, { step: "d0b" }, { step: "d1" }, { step: "d4" }, { step: "d2" }, { step: "d2b" }, { step: "d-bank" }, { step: "d2c" }, { step: "d2d" }, { step: "d2e" },
    { step: "d-devices" }, { step: "d2f" }, { step: "d-pin" }, { step: "d3" }, { step: "d-choose" }, { step: "d5" }, { step: "d-yes" },
    { step: "d-devices", label: "Linked devices look normal", sc: { devices: "normal" } },
    { step: "d-stuck", sc: { uninstall: "fail" } }, { step: "d5", label: "Finished, app still there", sc: { uninstall: "fail" } },
  ] },
];

export const stepHref = (step: string, sc: Partial<Scenario> = {}) => {
  const q = new URLSearchParams(Object.entries(sc).filter(([k, v]) => DEFAULTS[k as keyof Scenario] !== v) as [string, string][]).toString();
  return `/app/${flowOf(step)}/${step}${q ? `?${q}` : ""}`;
};
