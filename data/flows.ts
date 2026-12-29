import type { FileKind } from "./cast";

export type FlowId = "a" | "b" | "c" | "d";
export interface Scenario {
  file: FileKind;
  chat: "rohan" | "family";
  call: "answers" | "missed";
  net: "online" | "offline";
  send: "ok" | "fail";
  protect: "blocks" | "misses";
  help: "ok" | "fail";
  timer: "normal" | "over";
  devices: "unknown" | "normal";
  uninstall: "ok" | "fail";
  who: "papa" | "rohan";
  via: "call" | "sms";
  asked: "no" | "yes";
  /** Where Rohan entered the first-hour steps: after warning everyone (D4), or early because the app won't uninstall */
  entry: "d4" | "stuck";
}
export const DEFAULTS: Scenario = {
  file: "apk", chat: "rohan", call: "answers", net: "online", send: "ok", protect: "blocks",
  help: "ok", timer: "normal", devices: "unknown", uninstall: "ok", who: "papa", via: "call", asked: "no", entry: "d4",
};

export const FLOWS: Record<FlowId, { name: string; line: string; start: string }> = {
  a: { name: "Today", line: "What happens now when a hacked relative sends an app file.", start: "a1" },
  b: { name: "Check with them first", line: "The file says what it is, and one call settles it.", start: "b1" },
  c: { name: "I opened it", line: "Five steps for the first hour, one at a time.", start: "c1" },
  d: { name: "The hacked sender", line: "Rohan finds out, secures his account and warns people.", start: "d0a" },
};

/** main steps appear in order in the step list, side steps under "Side paths" */
export interface StepInfo { flow: FlowId; tag?: string; title: string; side?: boolean; time: string }
export const STEPS: Record<string, StepInfo> = {
  a1: { flow: "a", tag: "A1", title: "The file arrives", time: "8:02" },
  a2: { flow: "a", tag: "A2", title: "Android asks to install", time: "8:03" },

  b1: { flow: "b", tag: "B1", title: "File type comes first", time: "8:02" },
  b2: { flow: "b", tag: "B2", title: "Check sheet", time: "8:03" },
  b3: { flow: "b", tag: "B3", title: "Call Rohan", time: "8:04" },
  b4: { flow: "b", tag: "B4", title: "Did Rohan send it?", time: "8:05" },
  b5: { flow: "b", tag: "B5", title: "Stop it spreading", time: "8:05" },
  b6: { flow: "b", tag: "B6", title: "Warnings sent", time: "8:06" },
  b7: { flow: "b", tag: "B7", title: "Back in the chat", time: "8:06" },
  "b-missed": { flow: "b", title: "Rohan didn't pick up", side: true, time: "8:05" },
  "b-sms": { flow: "b", title: "SMS sent, waiting", side: true, time: "8:05" },
  "b-reply": { flow: "b", title: "Rohan replies", side: true, time: "8:07" },
  "b-yes": { flow: "b", title: "Rohan did send it", side: true, time: "8:05" },
  "b-offline": { flow: "b", title: "You're offline", side: true, time: "8:03" },
  "b-wait": { flow: "b", title: "Open anyway, with a wait", side: true, time: "8:05" },
  "b-install": { flow: "b", title: "Install screen with reminder", side: true, time: "8:05" },
  "b-blocked": { flow: "b", title: "Play Protect blocks it", side: true, time: "8:05" },
  "b-failed": { flow: "b", title: "Warnings didn't send", side: true, time: "8:06" },

  c0: { flow: "c", tag: "C0", title: "Way in from Settings", time: "8:15" },
  c1: { flow: "c", tag: "C1", title: "Act now", time: "8:16" },
  c1b: { flow: "c", title: "1 of 5 done", side: true, time: "8:17" },
  c2: { flow: "c", tag: "C2", title: "2 of 5 done", time: "8:28" },
  c2b: { flow: "c", title: "3 of 5 done", side: true, time: "8:29" },
  c2c: { flow: "c", title: "4 of 5 done", side: true, time: "8:32" },
  c3: { flow: "c", tag: "C3", title: "All done", time: "8:37" },
  "c-net": { flow: "c", title: "Turn off the internet", side: true, time: "8:16" },
  "c-bank": { flow: "c", title: "Calling the bank", side: true, time: "8:18" },
  "c-1930": { flow: "c", title: "Calling 1930", side: true, time: "8:28" },
  "c-nobank": { flow: "c", title: "Bank call didn't connect", side: true, time: "8:18" },
  "c-no1930": { flow: "c", title: "1930 call didn't connect", side: true, time: "8:28" },

  d0a: { flow: "d", tag: "D0a", title: "Sending is paused", time: "8:04" },
  d0b: { flow: "d", tag: "D0b", title: "SMS from Papa", time: "8:06" },
  d1: { flow: "d", tag: "D1", title: "Was this you?", time: "8:04" },
  d2: { flow: "d", tag: "D2", title: "Secure your account", time: "8:04" },
  "d-devices": { flow: "d", title: "Linked devices", side: true, time: "8:05" },
  d2b: { flow: "d", title: "1 of 3 done", side: true, time: "8:05" },
  "d-app": { flow: "d", title: "Remove the app", side: true, time: "8:05" },
  "d-stuck": { flow: "d", title: "The app won't uninstall", side: true, time: "8:06" },
  d2c: { flow: "d", title: "2 of 3 done", side: true, time: "8:06" },
  "d-pin": { flow: "d", title: "Two-step PIN", side: true, time: "8:06" },
  d3: { flow: "d", tag: "D3", title: "Tell people", time: "8:07" },
  "d-choose": { flow: "d", title: "Choose chats", side: true, time: "8:07" },
  d4: { flow: "d", tag: "D4", title: "Protect your money", time: "8:08" },
  d5: { flow: "d", tag: "D5", title: "Secure again", time: "8:09" },
  "d-yes": { flow: "d", title: "Yes, I sent it", side: true, time: "8:05" },
  "d-chats": { flow: "d", title: "Back to chats", side: true, time: "8:09" },
};
export const flowOf = (step: string): FlowId => STEPS[step].flow;

/** Scenario switches in the prototype controls. Turning one on jumps to where it shows. */
export interface Toggle { flow: FlowId; key: keyof Scenario; on: string; label: string; jump: string }
export const TOGGLES: Toggle[] = [
  { flow: "b", key: "chat", on: "family", label: "File arrives in the family group", jump: "b2" },
  { flow: "b", key: "call", on: "missed", label: "Rohan doesn't pick up", jump: "b3" },
  { flow: "b", key: "net", on: "offline", label: "Papa is offline", jump: "b-offline" },
  { flow: "b", key: "protect", on: "misses", label: "Play Protect misses the app", jump: "b-install" },
  { flow: "b", key: "send", on: "fail", label: "Warnings fail to send", jump: "b5" },
  { flow: "c", key: "help", on: "fail", label: "Calls don't connect", jump: "c1b" },
  { flow: "c", key: "timer", on: "over", label: "More than an hour has passed", jump: "c2" },
  { flow: "d", key: "devices", on: "normal", label: "Linked devices look normal", jump: "d-devices" },
  { flow: "d", key: "uninstall", on: "fail", label: "The app won't uninstall", jump: "d-app" },
];
export const FILES: { id: FileKind; label: string }[] = [
  { id: "apk", label: "App" }, { id: "zip", label: "ZIP" }, { id: "rar", label: "RAR" }, { id: "iso", label: "ISO" }, { id: "safe", label: "Photo, PDF, video" },
];

/** Everything on /states */
export interface StateCard { step: string; label: string; edge?: number; sc?: Partial<Scenario> }
export const STATE_GROUPS: { title: string; flow: FlowId; cards: StateCard[] }[] = [
  { title: "Today", flow: "a", cards: [
    { step: "a1", label: "A1 The file arrives" }, { step: "a2", label: "A2 Android asks to install" },
  ] },
  { title: "Check with them first", flow: "b", cards: [
    { step: "b1", label: "B1 File type comes first" }, { step: "b2", label: "B2 Check sheet" }, { step: "b3", label: "B3 Call Rohan" },
    { step: "b4", label: "B4 Did Rohan send it?" }, { step: "b5", label: "B5 Stop it spreading" }, { step: "b6", label: "B6 Warnings sent" },
    { step: "b7", label: "B7 Back in the chat" },
  ] },
  { title: "Recipient edge states", flow: "b", cards: [
    { step: "b1", label: "Photo, PDF and video: no warning", edge: 1, sc: { file: "safe" } },
    { step: "b1", label: "ZIP file", edge: 2, sc: { file: "zip" } },
    { step: "b1", label: "RAR file", edge: 2, sc: { file: "rar" } },
    { step: "b1", label: "ISO file", edge: 2, sc: { file: "iso" } },
    { step: "b2", label: "Archive check sheet", edge: 2, sc: { file: "zip" } },
    { step: "b1", label: "File in the family group", edge: 3, sc: { chat: "family" } },
    { step: "b2", label: "Group check sheet", edge: 3, sc: { chat: "family" } },
    { step: "b-missed", label: "Rohan didn't pick up", edge: 4, sc: { call: "missed" } },
    { step: "b-offline", label: "Offline", edge: 5, sc: { net: "offline" } },
    { step: "b-sms", label: "SMS sent, waiting", edge: 6 },
    { step: "b-reply", label: "Rohan replies", edge: 6 },
    { step: "b-yes", label: "Rohan did send it", edge: 7 },
    { step: "b-wait", label: "Open anyway, with a wait", edge: 8 },
    { step: "b-install", label: "Install screen with reminder", edge: 8 },
    { step: "b-blocked", label: "Play Protect blocks it", edge: 8 },
    { step: "b-failed", label: "Warnings didn't send", edge: 9 },
  ] },
  { title: "I opened it", flow: "c", cards: [
    { step: "c0", label: "C0 Way in from Settings" }, { step: "c1", label: "C1 Act now" }, { step: "c-net", label: "Turn off the internet" },
    { step: "c1b", label: "1 of 5 done" }, { step: "c-bank", label: "Calling the bank" }, { step: "c2", label: "C2 2 of 5 done" },
    { step: "c-1930", label: "Calling 1930" }, { step: "c2b", label: "3 of 5 done" }, { step: "c2c", label: "4 of 5 done" }, { step: "c3", label: "C3 All done" },
  ] },
  { title: "First-hour edge states", flow: "c", cards: [
    { step: "c-nobank", label: "Bank call didn't connect", edge: 10 },
    { step: "c-no1930", label: "1930 call didn't connect", edge: 10 },
    { step: "c2", label: "More than an hour has passed", edge: 11, sc: { timer: "over" } },
  ] },
  { title: "The hacked sender", flow: "d", cards: [
    { step: "d0a", label: "D0a Sending is paused" }, { step: "d0b", label: "D0b SMS from Papa" }, { step: "d1", label: "D1 Was this you?" },
    { step: "d2", label: "D2 Secure your account" }, { step: "d-devices", label: "Linked devices" }, { step: "d2b", label: "1 of 3 done" },
    { step: "d-app", label: "Remove the app" }, { step: "d2c", label: "2 of 3 done" }, { step: "d-pin", label: "Two-step PIN" },
    { step: "d3", label: "D3 Tell people" }, { step: "d-choose", label: "Choose chats" }, { step: "d4", label: "D4 Protect your money" },
    { step: "d5", label: "D5 Secure again" }, { step: "d-yes", label: "Yes, I sent it" },
  ] },
  { title: "Sender edge states", flow: "d", cards: [
    { step: "d-devices", label: "Linked devices look normal", edge: 12, sc: { devices: "normal" } },
    { step: "d2b", label: "Skipped to step 2", edge: 12, sc: { devices: "normal" } },
    { step: "d-stuck", label: "The app won't uninstall", edge: 13, sc: { uninstall: "fail" } },
    { step: "d5", label: "Finished, app still there", edge: 13, sc: { uninstall: "fail" } },
  ] },
];

export const stepHref = (step: string, sc: Partial<Scenario> = {}) => {
  const q = new URLSearchParams(Object.entries(sc).filter(([k, v]) => DEFAULTS[k as keyof Scenario] !== v) as [string, string][]).toString();
  return `/app/${flowOf(step)}/${step}${q ? `?${q}` : ""}`;
};
