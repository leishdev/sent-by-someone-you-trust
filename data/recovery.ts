/** One recovery for both people. Papa opened the file, Rohan's phone sent it: same app, same eight steps.
 *  Everything that differs between them is in PEOPLE. The words are in data/strings. */
import type { StepInfo } from "./flows";

export type Who = "papa" | "rohan";
export const MONEY = ["internet", "bank", "1930", "remove"] as const;
export const ACCOUNT = ["online", "devices", "pin", "tell"] as const;
export type Slug = (typeof MONEY)[number] | (typeof ACCOUNT)[number];
export const SLUGS: Slug[] = [...MONEY, ...ACCOUNT];

export interface Person { p: "c" | "d"; opened: string; before: string; after: string; at: Record<Slug | "done", string> }
export const PEOPLE: Record<Who, Person> = {
  papa: { p: "c", opened: "8:14", before: "b1", after: "c-chat",
    at: { internet: "8:16", bank: "8:18", "1930": "8:28", remove: "8:33", online: "8:34", devices: "8:35", pin: "8:35", tell: "8:36", done: "8:37" } },
  rohan: { p: "d", opened: "7:55", before: "d-money", after: "d-chats",
    at: { internet: "8:07", bank: "8:08", "1930": "8:12", remove: "8:16", online: "8:17", devices: "8:18", pin: "8:18", tell: "8:19", done: "8:20" } },
};
export const whoIs = (step: string): Who => (step.startsWith("d") ? "rohan" : "papa");
/** "c-bank-call" is the call inside the step "bank" */
export const slugOf = (step: string) => SLUGS.find((s) => new RegExp(`^[cd]-${s}(-|$)`).test(step));
export const minutesSince = (from: string, to: string) => { const m = (x: string) => { const [h, n] = x.split(":").map(Number); return h * 60 + n; }; return m(to) - m(from); };

const T: [string, string, string, boolean?][] = [
  ["internet", "Turn off the internet", "This cuts the app off. Phone calls still work without the internet."],
  ["bank", "Call your bank", "The bank can stop money leaving, so it is the first call."],
  ["bank-call", "On the call with the bank", "One sentence to read out, because it's hard to explain when you're frightened.", true],
  ["bank-fail", "Bank call didn't connect", "The step stays open, with another way to call.", true],
  ["1930", "Call 1930", "The details are filled in already, so nobody has to go and look for them."],
  ["1930-call", "On the call with 1930", "The same details stay on screen during the call.", true],
  ["1930-fail", "1930 call didn't connect", "The step stays open, with another way to call.", true],
  ["remove", "Remove the app", "The app goes before the internet comes back, or it could start again."],
  ["stuck", "The app won't uninstall", "The other steps need the internet, which isn't safe while the app is there.", true],
  ["online", "Internet back on", "The next steps can't work offline, so this is a step of its own."],
  ["devices", "Check linked devices", ""],
  ["pin", "Two-step verification", "Without a PIN, someone could take the account again."],
  ["pin-entry", "Choose a PIN", "The demo keeps no digits, only how many were typed.", true],
  ["tell", "Tell people", ""],
  ["done", "Back in control", "It says what was done. It doesn't promise that everything is safe."],
];
const OWN: Record<Who, Record<string, string>> = {
  papa: { devices: "The app may have reached his WhatsApp too, so he checks his own account.", tell: "His phone may have passed the file on too, so it says \"or from me\"." },
  rohan: { devices: "The device he doesn't know could still be reading his messages.", tell: "Everyone who got the file gets the correction, from the same account." },
};
/** The steps for one person, ready to go in the step list */
export const recoverySteps = (who: Who): Record<string, StepInfo> => {
  const { p, at } = PEOPLE[who];
  return Object.fromEntries(T.map(([id, title, why, side]) => {
    const key = id === "stuck" ? "remove" : (id.replace(/-(call|fail|entry)$/, "") as Slug | "done");
    return [`${p}-${id}`, { flow: p, title, side, time: at[key], why: OWN[who][id] ?? why }];
  }));
};
