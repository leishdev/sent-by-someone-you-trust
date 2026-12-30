import { stepHref, type Scenario } from "./flows";
// kind: fail = where it breaks today, new = a touchpoint this concept adds, type = the file says what it is, plain = just what happens
export type Kind = "plain" | "fail" | "new" | "type";
export interface Cell { text: string; kind?: Kind; href?: string }
export type Mode = "today" | "concept";
export const COLUMNS = ["File arrives", "Tap", "Check", "Confirmed fake", "Spread stopped", "Opened by mistake", "First hour", "Recovery"];
const go = (step: string, sc?: Partial<Scenario>) => stepHref(step, sc);

export interface Lane { name: string; note?: string; cells: Record<Mode, (Cell | null)[]> }
export const LANES: Lane[] = [
  { name: "Papa", note: "Recipient", cells: {
    today: [
      { text: "Sees an invitation from his son", href: go("a1") },
      { text: "Opens it. He trusts the sender", kind: "fail", href: go("a2") },
      { text: "No one suggests checking with Rohan", kind: "fail", href: go("a1") },
      null,
      null,
      { text: "Installs it and doesn't know what it does", kind: "fail", href: go("a2") },
      { text: "Doesn't know who to call first", kind: "fail" },
      { text: "Chases the bank on his own" },
    ],
    concept: [
      { text: "Sees \"App file\" before the file name", kind: "type", href: go("b1") },
      { text: "Gets a check sheet, not the installer", kind: "new", href: go("b2") },
      { text: "Calls or texts Rohan in one tap", kind: "new", href: go("b3") },
      { text: "Answers one question", kind: "new", href: go("b4") },
      { text: "Sends two ready-made warnings", kind: "new", href: go("b5") },
      { text: "Taps \"Already opened it?\"", kind: "new", href: go("b2") },
      { text: "Follows five steps, one at a time", kind: "new", href: go("c1") },
      { text: "Has a dated summary to share", kind: "new", href: go("c3") },
    ] } },
  { name: "Family group", cells: {
    today: [
      { text: "Gets the same file" }, null,
      { text: "Someone may notice, but no one is told", kind: "fail" }, null,
      { text: "More people open and pass it on", kind: "fail" }, null, null,
      { text: "Hears about it after the money is gone", kind: "fail" },
    ],
    concept: [
      { text: "Sees the same label in the group", kind: "type", href: go("b1", { chat: "family" }) }, null, null, null,
      { text: "24 people get a warning that blames the hack", kind: "new", href: go("b6") }, null,
      { text: "Warned by SMS, as his internet is off", kind: "new", href: go("c2b") },
      null,
    ] } },
  { name: "Rohan", note: "Hacked sender", cells: {
    today: [
      { text: "Doesn't know his account sent it", kind: "fail" }, null,
      { text: "Only finds out if someone calls him" }, null,
      { text: "Has no clear steps to follow", kind: "fail" }, null, null,
      { text: "Explains it to each person himself" },
    ],
    concept: [
      { text: "Is asked \"Was this you?\"", kind: "new", href: go("d1") }, null,
      { text: "Answers Papa's phone call", kind: "new", href: go("b3") },
      { text: "Gets the steps by SMS", kind: "new", href: go("d0b") },
      { text: "Tells all 38 chats at once", kind: "new", href: go("d3") }, null,
      { text: "Starts the same five steps", kind: "new", href: go("d4") },
      { text: "WhatsApp back under his control", kind: "new", href: go("d5") },
    ] } },
  { name: "WhatsApp", note: "Backstage", cells: {
    today: [
      { text: "Delivers it. Scam Alert skips saved contacts", kind: "fail", href: go("a1") },
      { text: "May show a general warning, then hands the file to Android" }, null, null,
      { text: "Keeps sending from the hacked account", kind: "fail" }, null, null, null,
    ],
    concept: [
      { text: "Reads the file type. Pauses mass sending", kind: "new", href: go("d0a") },
      { text: "Holds the file closed", kind: "new", href: go("b2") }, null,
      { text: "Deletes the file, takes the report", kind: "new", href: go("b7") },
      { text: "Sends the warnings, retries if they fail", kind: "new", href: go("b-failed") },
      { text: "Waits 10 seconds before handing over", kind: "new", href: go("b-wait") },
      { text: "Keeps the details to read out", kind: "new", href: go("c2") },
      { text: "Logs out the unknown device", kind: "new", href: go("d-devices") },
    ] } },
  { name: "Android", note: "And Play Protect", cells: {
    today: [
      null, { text: "Asks to allow unknown apps", href: go("a2") }, null, null, null,
      { text: "Blocks some risky apps. Others get past", kind: "fail" }, null, null,
    ],
    concept: [
      null, null, { text: "Places a normal phone call", href: go("b3") }, null, null,
      { text: "Installer and Play Protect still apply", href: go("b-handoff") },
      { text: "Turns off the internet. Calls still work", href: go("c1") },
      { text: "Removes the app", href: go("d2b") },
    ] } },
  { name: "Bank", cells: {
    today: [null, null, null, null, null, { text: "Sees a correct OTP" }, { text: "Only acts once it is called", kind: "fail" }, { text: "Looks into it after the money is gone" }],
    concept: [null, null, null, null, null, null, { text: "Called second, to block cards and UPI", kind: "new", href: go("c-bank") }, { text: "Gets the summary", kind: "new", href: go("c3") }],
  } },
  { name: "1930 and I4C", cells: {
    today: [null, null, null, null, null, null, { text: "Often not the first call", kind: "fail" }, { text: "Takes the report if someone knows to call" }],
    concept: [null, null, null, null, null, null, { text: "Called third, with the details ready", kind: "new", href: go("c-1930") }, { text: "Online report, after the calls", kind: "new", href: go("c2c") }],
  } },
];
/** Drawn above the lane with this name */
export const LINES: Record<string, string> = { WhatsApp: "Line of visibility" };
export const LAST_LINE = "Line of internal interaction";

export const EVIDENCE: (string | null)[] = [
  "12 of 16 check who sent it. 8 check the file type.",
  "3 of 16 would open \"Wedding Invitation.apk\" from family.",
  "People aged 40 to 50 said they open a file if their kids sent it.",
  null, null,
  "Older interviewees \"don't know what happens\" after opening. 2 of 16 have carried on past a phone warning.",
  "Only 1 of 16 would call 1930 first. 9 would call their bank.",
  null,
];

export const NOT_DONE = [
  ["Block every app file", "It would break real apps that events and government offices share this way. The concept slows people down and explains, and still lets them choose."],
  ["Warn about the person", "Telling Papa that Rohan looks like a scammer would hurt their trust and usually be wrong. Rohan is a victim too, so every screen talks about the file or the hack."],
  ["Run another awareness campaign", "13 of 16 people rated themselves 4 or 5 out of 5 at spotting scam files, and some still open them. They already know. The help has to arrive at the tap."],
  ["Share signals between companies", "WhatsApp, Android and banks could warn each other. That needs privacy and business agreements a prototype can't show, so I left it out rather than pretend."],
];
