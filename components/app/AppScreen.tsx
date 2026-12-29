"use client";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { STEPS, type Scenario } from "@/data/flows";
import { EnvCtx, makeF, STRINGS, useEnv, type Env, type Go, type Prefs } from "@/lib/proto";
import { AskSheet, CheckSheet, MissedSheet, OfflineSheet, SmsSheet, WaitSheet, YesSheet } from "./BSheets";
import { SentScreen, WarnScreen } from "./BScreens";
import { FirstHour, NetSheet, PrivacyScreen } from "./CScreens";
import { ChatScreen } from "./Chat";
import { ChatListScreen, ChooseScreen, DevicesScreen, MoneyScreen, PinScreen, SecureDone, SecureScreen, SmsThread, TellScreen, WasThisYou, YesISent } from "./DScreens";
import { AppInfoScreen, CallScreen, InstallScreen } from "./System";
import { EASE, Scrim } from "./ui";

const noop = () => {};

/** Which full screen sits underneath each step. Steps that share a key don't re-animate. */
const BASE: Record<string, [string, () => ReactNode]> = {
  chat: ["chat", () => <ChatScreen />],
  a2: ["a2", () => <InstallScreen />],
  "b-install": ["install", () => <InstallScreen />],
  "b-blocked": ["install", () => <InstallScreen />],
  b3: ["b3", () => <CallScreen to="rohan" />],
  b5: ["warn", () => <WarnScreen />],
  "b-failed": ["warn", () => <WarnScreen />],
  b6: ["b6", () => <SentScreen />],
  c0: ["c0", () => <PrivacyScreen />],
  "c-bank": ["c-bank", () => <CallScreen to="bank" />],
  "c-1930": ["c-1930", () => <CallScreen to="1930" />],
  d0a: ["d0a", () => <ChatListScreen />],
  "d-chats": ["d-chats", () => <ChatListScreen />],
  d0b: ["d0b", () => <SmsThread />],
  d1: ["d1", () => <WasThisYou />],
  "d-devices": ["d-devices", () => <DevicesScreen />],
  "d-app": ["d-app", () => <AppInfoScreen />],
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
  "c-net": ["net", () => <NetSheet />],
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

const CLOSE_TO: Record<string, string> = { "c-net": "c1" };

function StatusBar({ time, offline }: { time: string; offline: boolean }) {
  return (
    <div aria-hidden="true" className="statusbar pointer-events-none absolute inset-x-0 top-0 z-10 flex h-9 items-center justify-between pr-6 pl-7 text-[13px] font-medium">
      <span>{time}</span>
      <span className="flex items-center gap-1">{!offline && <Icon name="wifi" size={16} />}<Icon name="signal_cellular_alt" size={16} /><Icon name="battery_full_alt" size={16} /></span>
    </div>
  );
}

interface Props extends Prefs { step: string; sc: Scenario; still?: boolean; go?: Go }

export const AppScreen = memo(function AppScreen({ step, sc, lang, theme, size, still = false, go = noop }: Props) {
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

  const offline = sc.net === "offline" || /^c(1b|2|3|-bank|-1930|-no)/.test(step);
  return (
    <EnvCtx.Provider value={env}>
      <div ref={root} onFocus={(e) => { e.currentTarget.dataset.used = "1"; }} lang={lang} data-theme={theme} data-size={size} className="screen app">
        <AnimatePresence initial={false}>
          <motion.div key={key} data-base tabIndex={-1} inert={!!sheet} className="absolute inset-0"
            initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            <Freeze>{Screen()}</Freeze>
          </motion.div>
        </AnimatePresence>
        <StatusBar time={STEPS[step].time} offline={offline} />
        <AnimatePresence initial={false}>
          {sheet && <Scrim key="scrim" onClick={() => go(CLOSE_TO[step] ?? "b1")} />}
          {sheet && <div key={sheet[0]} className="contents"><Freeze>{sheet[1]()}</Freeze></div>}
        </AnimatePresence>
        <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-4 bottom-[calc(var(--nb)+16px)] z-40">
          <AnimatePresence>
            {note && (
              <motion.p key={note.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                className="t-body rounded-lg bg-[#2b3438] px-4 py-3 text-white shadow-[0_2px_8px_rgb(0_0_0/0.24)]">{note.m}</motion.p>
            )}
          </AnimatePresence>
        </div>
        <div aria-hidden="true" className="navbar absolute inset-x-0 bottom-2 z-[45] mx-auto h-1 w-28 rounded-full bg-text opacity-80" />
      </div>
    </EnvCtx.Provider>
  );
});
