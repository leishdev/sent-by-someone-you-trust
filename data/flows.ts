import { SENT, type FileKind } from "./files";
import { ACCOUNT, recoverySteps, slugOf } from "./recovery";

export type FlowId = "a" | "b" | "c" | "d";
export interface Scenario {
  file: FileKind;
  chat: "rohan" | "family";
  /** Settings > Privacy > Check risky files */
  check: "on" | "off";
  call: "answers" | "missed";
  /** offline: no signal at all, so no calls or SMS either */
  net: "online" | "offline";
  send: "ok" | "fail";
  help: "ok" | "fail";
  timer: "normal" | "over";
  via: "call" | "sms";
  /** yes: asked for a photo instead. confirmed: Rohan did send it, and it was opened */
  asked: "no" | "yes" | "confirmed";
}
export const DEFAULTS: Scenario = {
  file: "apk", chat: "rohan", check: "on", call: "answers", net: "online", send: "ok",
  help: "ok", timer: "normal", via: "call", asked: "no",
};

export const FLOWS: Record<FlowId, { name: string; line: string; start: string }> = {
  a: { name: "Today", line: "What happens now when a hacked relative sends an app file.", start: "a1" },
  b: { name: "Check with them first", line: "The file says what it is, and one call settles it.", start: "b1" },
  c: { name: "I opened it", line: "Four steps to protect the money, then four to secure WhatsApp.", start: "c-internet" },
  d: { name: "The hacked sender", line: "Rohan gets the same help, and tells everyone who got the file.", start: "d0a" },
};

/** Main steps appear in order in the step list, side steps under Scenarios. `why` is the caption: two lines on a small phone, so 85 letters at most. */
export interface StepInfo { flow: FlowId; title: string; side?: boolean; time: string; why: string }
export const STEPS: Record<string, StepInfo> = {
  a1: { flow: "a", title: "The file arrives", time: "8:02", why: "The three letters that matter are the smallest thing on the file." },
  a2: { flow: "a", title: "Android takes over", time: "8:03", why: "Android may show a general warning. It doesn't suggest checking with Rohan." },
  // SPACE FOR LEISHEMBA: the real WhatsApp warning on Android goes here as step a3, once there is a screenshot of it. Don't draw one from memory.

  b1: { flow: "b", title: "File type comes first", time: "8:02", why: "The label sits above the name, because a scammer can write any name." },
  b2: { flow: "b", title: "Check sheet", time: "8:03", why: "Calling Rohan is the easy choice. Opening the file is still possible, but quiet." },
  b3: { flow: "b", title: "Call Rohan", time: "8:04", why: "A normal phone call, because a hacker could answer on WhatsApp." },
  b4: { flow: "b", title: "Did Rohan send it?", time: "8:05", why: "One question right after the call, while the answer is fresh." },
  b5: { flow: "b", title: "Stop it spreading", time: "8:05", why: "The messages are ready to send, and they blame the hack, not Rohan." },
  b6: { flow: "b", title: "Warnings sent", time: "8:06", why: "It says who the warning went to. It can't say who has read it." },
  b7: { flow: "b", title: "Back in the chat", time: "8:06", why: "The file is gone, so nobody opens it by mistake tomorrow." },
  "b-missed": { flow: "b", title: "Rohan didn't pick up", side: true, time: "8:05", why: "No answer isn't a yes. The file stays closed until he answers." },
  "b-sms": { flow: "b", title: "SMS sent, waiting", side: true, time: "8:05", why: "SMS reaches Rohan's phone without going through the hacked account." },
  "b-reply": { flow: "b", title: "Rohan replies", side: true, time: "8:07", why: "His own words settle it, and lead straight to warning the others." },
  "b-yes": { flow: "b", title: "Rohan did send it", side: true, time: "8:05", why: "He confirmed it, so there is no wait. A photo is still safer to open." },
  "b-offline": { flow: "b", title: "No signal", side: true, time: "8:03", why: "With no signal there is no way to check, so the file waits too." },
  "b-wait": { flow: "b", title: "Open anyway, with a wait", side: true, time: "8:05", why: "Five seconds to change your mind. Only unconfirmed files have to wait." },
  "b-handoff": { flow: "b", title: "Opened anyway", side: true, time: "8:05", why: "Android's install screen opens next. Play Protect may still block the app." },
  "b-failed": { flow: "b", title: "Warnings didn't send", side: true, time: "8:06", why: "The messages are kept, so trying again is one tap." },

  c0: { flow: "c", title: "Way in from Settings", time: "8:15", why: "Help is easy to find later. The check can be turned off here, and only here." },
  ...recoverySteps("papa"),
  "c-chat": { flow: "c", title: "Back in the chat", side: true, time: "8:37", why: "The file is gone, so nobody opens it again." },
  "c-off": { flow: "c", title: "Turn the check off", side: true, time: "8:15", why: "It asks once. The check sheet never offers this, so a caller can't ask for it." },

  d0a: { flow: "d", title: "Sending is paused", time: "8:04", why: "The same app file went to many chats at once, which isn't how people send." },
  d0b: { flow: "d", title: "SMS from Papa", time: "8:06", why: "No link, because a security link in a text is what a scam looks like." },
  d1: { flow: "d", title: "Was this you?", time: "8:06", why: "A question, because it could have been him. It shows what was sent." },
  "d-money": { flow: "d", title: "Money comes first", time: "8:06", why: "A hacked account can be recovered later. Money is much harder to get back." },
  ...recoverySteps("rohan"),
  "d-choose": { flow: "d", title: "Choose chats", side: true, time: "8:19", why: "All 38 start ticked, so leaving someone out is a choice." },
  "d-yes": { flow: "d", title: "Yes, I sent it", side: true, time: "8:07", why: "WhatsApp believes him, explains once and gets out of the way." },
  "d-chats": { flow: "d", title: "Back to chats", side: true, time: "8:20", why: "Sending works again, and nothing else has changed." },
};
export const flowOf = (step: string): FlowId => STEPS[step]?.flow ?? "b";

/** Papa's file was a program for a computer, so his phone and his WhatsApp are not part of the recovery. */
export const onComputer = (step: string, sc: Scenario) => flowOf(step) === "c" && (sc.file === "exe" || sc.file === "vbs");
/** Never show Android steps for a computer file: anything after part one is the finish. */
export const settle = (step: string, sc: Scenario) => {
  if (!onComputer(step, sc)) return step;
  const slug = slugOf(step);
  return step === "c-stuck" || (slug && (ACCOUNT as readonly string[]).includes(slug)) ? "c-done" : step;
};

/** Steps the phone can't lead on from by itself: the way on sits beside the phone, or in the bar on a phone. */
export const ONWARD: Record<string, { label: string; step: string }> = {
  a2: { label: "See the concept", step: "b1" },
  "b-sms": { label: "Show his reply", step: "b-reply" },
  b7: { label: "See the SMS on Rohan's phone", step: "d0b" },
  d0b: { label: "Open WhatsApp", step: "d1" },
};
/** The caption, where the scenario changes what is true. */
export const why = (step: string, sc: Scenario) => {
  const g = SENT[sc.file].group;
  if (step === "b1") {
    if (g === "plain") return "Ordinary photos, videos and PDFs open as they always have.";
    if (sc.check === "off") return "The check is off, so the file opens on the first tap. The label stays.";
    if (g === "disguised") return "The name ends twice. The label gives the real type, which is an app.";
    if (g === "pdfcode") return "Many honest PDFs have code inside, such as forms. So it asks, and doesn't accuse.";
  }
  if (step === "b2" && g === "archive") return "No wait here. People send zip files for work every day.";
  if (step === "b2" && g === "pdfcode") return "No wait here, and no talk of hacking. Most PDFs like this are fine.";
  if (step === "b-handoff" && g === "archive") return "The archive opens next. Nothing is installed until a file inside it is opened.";
  if (step === "b-handoff" && g === "pdfcode") return "The PDF opens in the phone's own viewer. Nothing is installed.";
  if (step === "b-handoff" && (sc.file === "exe" || sc.file === "vbs")) return "A phone can't run this file. The danger starts on a computer.";
  if (onComputer(step, sc)) {
    if (step === "c-internet") return "Off the internet, the file can't send anything out.";
    if (step === "c-remove") return "Someone has to look at the computer before it can be used again.";
  }
  return STEPS[step].why;
};

/** Scenario switches in the prototype controls. Turning one on jumps to where it shows. */
export interface Toggle { flow: FlowId; key: keyof Scenario; on: string; label: string; jump: string }
export const TOGGLES: Toggle[] = [
  { flow: "b", key: "check", on: "off", label: "The check is turned off", jump: "b1" },
  { flow: "b", key: "chat", on: "family", label: "File arrives in the family group", jump: "b2" },
  { flow: "b", key: "call", on: "missed", label: "Rohan doesn't pick up", jump: "b3" },
  { flow: "b", key: "net", on: "offline", label: "Papa has no signal", jump: "b-offline" },
  { flow: "b", key: "send", on: "fail", label: "Warnings fail to send", jump: "b5" },
  { flow: "c", key: "file", on: "exe", label: "Opened on a computer", jump: "c-internet" },
  { flow: "c", key: "help", on: "fail", label: "Calls don't connect", jump: "c-bank" },
  { flow: "c", key: "timer", on: "over", label: "More than an hour has passed", jump: "c-bank" },
  { flow: "d", key: "help", on: "fail", label: "Calls don't connect", jump: "d-bank" },
  { flow: "d", key: "timer", on: "over", label: "More than an hour has passed", jump: "d-bank" },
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
    { step: "b1", label: "Unusual PDF", sc: { file: "pdfcode" } }, { step: "b2", label: "Check sheet, unusual PDF", sc: { file: "pdfcode" } },
    { step: "b1", label: "Ordinary photo, PDF and video", sc: { file: "safe" } },
    { step: "b1", label: "The check is turned off", sc: { check: "off" } },
  ] },
  { flow: "c", cards: [
    ...["c0", "c-internet", "c-bank", "c-bank-call", "c-1930", "c-1930-call", "c-remove", "c-online", "c-devices", "c-pin", "c-pin-entry", "c-tell", "c-done", "c-chat", "c-stuck", "c-bank-fail", "c-1930-fail"].map((step) => ({ step })),
    { step: "c-bank", label: "More than an hour has passed", sc: { timer: "over" } }, { step: "c-off" },
    ...([["c-internet", "Computer: disconnect it"], ["c-bank", "Computer: call your bank"], ["c-1930", "Computer: call 1930"], ["c-remove", "Computer: have it checked"], ["c-done", "Computer: finished"]] as const).map(([step, label]) => ({ step, label, sc: { file: "exe" as const } })),
  ] },
  { flow: "d", cards: ["d0a", "d0b", "d1", "d-money", "d-internet", "d-bank", "d-bank-call", "d-1930", "d-1930-call", "d-remove", "d-online", "d-devices", "d-pin", "d-pin-entry", "d-tell", "d-choose", "d-done", "d-chats", "d-yes", "d-stuck", "d-bank-fail", "d-1930-fail"].map((step) => ({ step })) },
];

export const stepHref = (step: string, sc: Partial<Scenario> = {}) => {
  const q = new URLSearchParams(Object.entries(sc).filter(([k, v]) => DEFAULTS[k as keyof Scenario] !== v) as [string, string][]).toString();
  return `/app/${flowOf(step)}/${step}${q ? `?${q}` : ""}`;
};
