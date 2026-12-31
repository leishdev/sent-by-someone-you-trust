"use client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { Glyph } from "@/components/app/ios";
import { spring, usePull } from "@/components/app/ui";
import { Controls } from "@/components/Controls";
import { PhoneStage } from "@/components/PhoneStage";
import { DISCLAIMER, SiteNav } from "@/components/Site";
import { DEFAULTS, ONWARD, settle, STEPS, stepHref, why, type Scenario } from "@/data/flows";
import { scenarioFromQuery, usePrefs, type Go } from "@/lib/proto";

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const stepIn = (path: string) => { const id = path.split("/").pop() ?? ""; return STEPS[id] ? id : "b1"; };

/** The /app shell. The phone stays mounted while the URL follows each step. */
export function Prototype() {
  const path = usePathname();
  // The phone keeps its own step, so a tap shows at once. Next follows the address in its own time, and Safari can leave that waiting.
  const [step, setStep] = useState(() => stepIn(path));
  const prefs = usePrefs();
  const [sc, setSc] = useState<Scenario>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [soft, setSoft] = useState(true); // cross-fade when the change comes from outside the phone
  const now = useRef(sc);

  const put = useCallback((s: Scenario) => { now.current = s; setSc(s); }, []);
  useBefore(() => { // before the first paint, so a link to a scenario never shows another one first
    const sync = () => { setSoft(true); setStep(stepIn(location.pathname)); put(scenarioFromQuery(location.search)); };
    sync();
    addEventListener("popstate", sync);
    // Earlier versions installed a service worker. Take it away again.
    navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
    return () => removeEventListener("popstate", sync);
  }, [put]);
  useEffect(() => setStep(stepIn(location.pathname)), [path]); // links and redirects

  const move = useCallback((s: string, patch: Partial<Scenario> | undefined, fade: boolean) => {
    const next = patch ? { ...now.current, ...patch } : now.current;
    if (patch) put(next);
    setSoft(fade);
    setStep(s);
    history.pushState(null, "", stepHref(s, next));
  }, [put]);
  const go = useCallback<Go>((s, patch) => move(s, patch, false), [move]);
  const jump = useCallback<Go>((s, patch) => move(s, patch, true), [move]);
  const at = settle(step, sc);
  const line = why(at, sc);
  useEffect(() => {
    const name = `${STEPS[at].title} | Sent by someone you trust`;
    const set = () => { if (document.title !== name) document.title = name; };
    set();
    const mo = new MutationObserver(set); // Next can put the first page's title back when it finishes late
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [at]);
  const on = ONWARD[step];
  const onward = on && (
    <button type="button" onClick={() => jump(on.step)} className="inline-flex min-h-11 items-center gap-2 font-medium text-ink underline underline-offset-4">{on.label}<Glyph name="arrow" size={16} /></button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="proto bg-paper" data-onward={on ? "" : undefined}>
        <header className="hidden min-[600px]:block"><SiteNav here="/app" /></header>
        <div className="lg:flex lg:justify-center lg:gap-4">
          <main className="flex flex-col items-center min-[600px]:pt-6 lg:w-[540px]">
            <div className="stage-live"><PhoneStage><AppScreen step={at} sc={sc} go={go} soft={soft} {...prefs} /></PhoneStage></div>
            <p className="mt-6 hidden text-center text-[13px] leading-4 whitespace-nowrap text-ink-2 min-[600px]:block">{DISCLAIMER}</p>
          </main>
          <aside aria-label="Prototype controls" className="hidden w-[320px] flex-col pt-6 pb-6 lg:flex">
            {/* Room for three lines and a link, so the panel never moves */}
            <div className="h-28 shrink-0"><p aria-live="polite" className="text-[15px] leading-5">{line}</p>{onward}</div>
            <Controls step={at} sc={sc} go={jump} />
          </aside>
        </div>
      </div>

      {/* Phones and tablets: one bar in the site's own style. The app takes the space above it, so nothing overlaps. */}
      <div className="bar fixed inset-x-0 bottom-0 z-[55] flex items-start gap-3 bg-paper px-4 text-ink lg:hidden">
        <div className="min-w-0 flex-1">
          <p aria-live="polite" className="caption flex h-14 items-center text-[13px] leading-[18px]"><span>{line}</span></p>
          {on && <div className="-mt-2 text-[15px]">{onward}</div>}
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Prototype controls" className="mt-1.5 grid size-11 shrink-0 place-items-center rounded-full bg-ink/7"><Glyph name="sliders" size={20} /></button>
      </div>
      <AnimatePresence>{open && <ControlSheet key="m" onClose={() => setOpen(false)}><Controls step={at} sc={sc} go={jump} onPick={() => setOpen(false)} /></ControlSheet>}</AnimatePresence>
    </MotionConfig>
  );
}

function ControlSheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { y, onPointerDown } = usePull(onClose);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const all = [...ref.current.querySelectorAll<HTMLElement>("button, a[href]")].filter((x) => x.offsetParent && x.tabIndex >= 0);
      const a = all[0], z = all[all.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); before?.focus({ preventScroll: true }); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <motion.div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div className="absolute inset-x-0 bottom-0 mx-auto max-w-[560px]" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring(0.4)}>
        <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Prototype controls" tabIndex={-1} style={{ y }}
          className="flex h-[86dvh] flex-col rounded-t-[32px] bg-paper outline-none">
          <div className="relative flex h-14 shrink-0 cursor-grab touch-none select-none items-end justify-end px-3" onPointerDown={onPointerDown}>
            <span aria-hidden="true" className="absolute top-[6px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#c4c4c8]" />
            <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-ink/7" aria-label="Close controls"><Glyph name="close" size={18} /></button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-6 pb-[env(safe-area-inset-bottom)]">{children}</div>
        </motion.div>
      </motion.div>
    </div>
  );
}
