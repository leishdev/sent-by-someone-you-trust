"use client";
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from "framer-motion";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { STEPS, type Scenario } from "@/data/flows";
import { EnvCtx, makeF, STRINGS, useEnv, type Env, type Go, type Prefs } from "@/lib/proto";
import { AskSheet, CheckSheet, MissedSheet, OfflineSheet, SmsSheet, WaitSheet, YesSheet } from "./BSheets";
import { SentScreen, WarnScreen } from "./BScreens";
import { FirstHour, PrivacyScreen } from "./CScreens";
import { ChatScreen } from "./Chat";
import { ChatListScreen, ChooseScreen, DevicesScreen, MoneyScreen, PinScreen, SecureDone, SecureScreen, SmsThread, TellScreen, WasThisYou, YesISent } from "./DScreens";
import { CallScreen } from "./Call";
import { StatusIcons } from "./ios";
import { Scrim, spring } from "./ui";

const noop = () => {};

/** Which full screen sits underneath each step. Steps that share a key don't re-animate. */
const BASE: Record<string, [string, () => ReactNode]> = {
  chat: ["chat", () => <ChatScreen />],
  b3: ["b3", () => <CallScreen to="rohan" />],
  b5: ["warn", () => <WarnScreen />],
  "b-failed": ["warn", () => <WarnScreen />],
  b6: ["b6", () => <SentScreen />],
  c0: ["c0", () => <PrivacyScreen />],
  "c-bank": ["c-bank", () => <CallScreen to="bank" />],
  "c-off": ["c0", () => <PrivacyScreen />],
  "d-bank": ["d-bank", () => <CallScreen to="bank" />],
  "c-1930": ["c-1930", () => <CallScreen to="1930" />],
  d0a: ["d0a", () => <ChatListScreen />],
  "d-chats": ["d-chats", () => <ChatListScreen />],
  d0b: ["d0b", () => <SmsThread />],
  d1: ["d1", () => <WasThisYou />],
  "d-devices": ["d-devices", () => <DevicesScreen />],
  "d-pin": ["d-pin", () => <PinScreen />],
  d3: ["d3", () => <TellScreen />],
  "d-choose": ["d-choose", () => <ChooseScreen />],
  d4: ["d4", () => <MoneyScreen />],
  d5: ["d5", () => <SecureDone />],
  "d-yes": ["d-yes", () => <YesISent />],
};
const base = (s: string) => {
  if (BASE[s]) return BASE[s];
  if (/^(c1|c2|c3|c-n)/.test(s)) return ["hour", () => <FirstHour />] as const;
  if (/^(d2|d-stuck)/.test(s)) return ["secure", () => <SecureScreen />] as const;
  return BASE.chat;
};
const SHEETS: Record<string, [string, () => ReactNode]> = {
  b2: ["b2", () => <CheckSheet />], b4: ["b4", () => <AskSheet />], "b-missed": ["missed", () => <MissedSheet />], "b-offline": ["off", () => <OfflineSheet />],
  "b-sms": ["sms", () => <SmsSheet />], "b-reply": ["sms", () => <SmsSheet />], "b-yes": ["yes", () => <YesSheet />], "b-wait": ["wait", () => <WaitSheet />],
};
/** A screen on its way out keeps showing what it last showed, and can no longer navigate. */
function Freeze({ children }: { children: ReactNode }) {
  const env = useEnv();
  const present = useIsPresent();
  const [kept, setKept] = useState(env);
  if (present && kept !== env) setKept(env);
  const value = useMemo(() => (present ? env : { ...kept, go: noop }), [present, env, kept]);
  return <EnvCtx.Provider value={value}>{children}</EnvCtx.Provider>;
}

/* iOS push: the new screen comes from the right, the old one moves 30% left and dims. Calls and jumps from the controls cross-fade. */
type Nav = { back: boolean; fade: boolean };
const PUSH: Variants = {
  enter: ({ back, fade }: Nav) => (fade ? { opacity: 0, x: 0 } : back ? { opacity: 0.6, x: "-30%" } : { opacity: 1, x: "100%" }),
  show: ({ fade }: Nav) => ({ opacity: 1, x: 0, transition: fade ? { duration: 0.2 } : spring(0.35) }),
  leave: ({ back, fade }: Nav) => (fade ? { opacity: 0, transition: { duration: 0.2 } } : { ...(back ? { x: "100%", zIndex: 5 } : { x: "-30%", opacity: 0.6 }), transition: { ...spring(0.35), zIndex: { duration: 0 } } }),
};
const ORDER = Object.keys(STEPS);
const isCall = (k: string) => k === "b3" || k === "c-bank" || k === "c-1930" || k === "d-bank";
const ROOTS = ["chat", "d-chats"];

function StatusBar({ time, offline }: { time: string; offline: boolean }) {
  return (
    <div aria-hidden="true" className="statusbar pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[62px] items-center justify-between text-[17px] leading-[22px] font-semibold">
      <span className="w-[138px] pt-0.5 pl-2 text-center">{time}</span>
      <span className="flex w-[138px] justify-center pt-0.5 pr-2"><StatusIcons offline={offline} /></span>
    </div>
  );
}

interface Props extends Prefs { step: string; sc: Scenario; still?: boolean; soft?: boolean; go?: Go }

export const AppScreen = memo(function AppScreen({ step, sc, lang, theme, size, still = false, soft = false, go = noop }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState<{ id: number; m: string } | null>(null);
  const toast = useCallback((m: string) => setNote({ id: Date.now(), m }), []);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 3500);
    return () => clearTimeout(id);
  }, [note]);

  const env = useMemo<Env>(() => {
    const t = STRINGS[lang];
    return { step, sc, still, go, toast, t, f: makeF(t, sc), lang, theme, size };
  }, [step, sc, still, go, toast, lang, theme, size]);

  const [key, Screen] = base(step);
  const sheet = SHEETS[step];
  const calm = useReducedMotion();
  const [nav, setNav] = useState<Nav & { step: string }>({ step, back: false, fade: true });
  if (nav.step !== step) {
    const from = base(nav.step)[0];
    setNav({ step, back: from !== key && (ROOTS.includes(key) || ORDER.indexOf(step) < ORDER.indexOf(nav.step)), fade: soft || !!calm || isCall(key) || isCall(from) });
  }

  // When a screen or sheet that held focus goes away, move focus to what is showing now.
  const last = useRef(step);
  const hasSheet = !!sheet;
  useEffect(() => {
    if (still || last.current === step) return;
    last.current = step;
    const el = root.current, a = document.activeElement;
    if (hasSheet || !el) return;
    const base = [...el.querySelectorAll<HTMLElement>("[data-base]")].pop();
    if (el.contains(a) ? !base?.contains(a) : a === document.body && el.dataset.used) base?.focus({ preventScroll: true });
  }, [step, hasSheet, still]);

  const offline = sc.net === "offline" || /^(c(1b|2|3|-bank|-1930|-no)|d(2b|2c|2d|-bank|-stuck)$)/.test(step) || (step === "d5" && sc.uninstall === "fail");
  return (
    <EnvCtx.Provider value={env}>
      <div ref={root} onFocus={(e) => { e.currentTarget.dataset.used = "1"; }} lang={lang} data-theme={theme} data-size={size} className="screen app">
        <AnimatePresence initial={false} custom={nav}>
          <motion.div key={key} data-base tabIndex={-1} inert={!!sheet} className="absolute inset-0"
            custom={nav} variants={PUSH} initial="enter" animate="show" exit="leave">
            <Freeze>{Screen()}</Freeze>
          </motion.div>
        </AnimatePresence>
        <StatusBar time={STEPS[step].time} offline={offline} />
        <AnimatePresence initial={false}>
          {sheet && <Scrim key="scrim" onClick={() => go("b1")} />}
          {sheet && <div key={sheet[0]} className="contents"><Freeze>{sheet[1]()}</Freeze></div>}
        </AnimatePresence>
        <div role="status" aria-live="polite" className="toast pointer-events-none absolute inset-x-4 z-[46]">
          <AnimatePresence>
            {note && (
              <motion.p key={note.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring(0.25)}
                className="t-sub mx-auto w-fit rounded-[22px] bg-[#38383b] px-4 py-2 text-center text-white">{note.m}</motion.p>
            )}
          </AnimatePresence>
        </div>
        <div aria-hidden="true" className="navbar pointer-events-none absolute inset-x-0 bottom-2 z-[45] mx-auto h-[5px] w-36 rounded-full bg-white" />
      </div>
    </EnvCtx.Provider>
  );
});
