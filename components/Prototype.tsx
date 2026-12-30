"use client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { Controls } from "@/components/Controls";
import { Icon } from "@/components/Icon";
import { PhoneStage } from "@/components/PhoneStage";
import { APK_NOTE, DISCLAIMER } from "@/components/Site";
import { DEFAULTS, STEPS, stepHref, type Scenario } from "@/data/flows";
import { scenarioFromQuery, usePrefs, type Go } from "@/lib/proto";

/** The /app shell. The phone stays mounted while the URL follows each step. */
export function Prototype() {
  const path = usePathname();
  const id = path.split("/").pop() ?? "b1";
  const step = STEPS[id] ? id : "b1";
  const prefs = usePrefs();
  const [sc, setSc] = useState<Scenario>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const now = useRef(sc);

  const put = useCallback((s: Scenario) => { now.current = s; setSc(s); }, []);
  useEffect(() => {
    const sync = () => put(scenarioFromQuery(location.search));
    sync();
    addEventListener("popstate", sync);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => removeEventListener("popstate", sync);
  }, [put]);
  useEffect(() => { try { localStorage.setItem("sbsyt-last", step); } catch { /* fine */ } }, [step]);

  const go = useCallback<Go>((s, patch) => {
    const next = patch ? { ...now.current, ...patch } : now.current;
    if (patch) put(next);
    history.pushState(null, "", stepHref(s, next));
  }, [put]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-paper lg:grid lg:h-dvh lg:grid-cols-[1fr_360px] lg:overflow-hidden">
        <main className="flex flex-col items-center min-[600px]:min-h-dvh min-[600px]:gap-8 min-[600px]:pt-10">
          <div className="stage-live rise">
            <PhoneStage><AppScreen step={step} sc={sc} go={go} {...prefs} /></PhoneStage>
          </div>
          <div className="rise-late hidden px-6 pb-4 text-center text-[13px] leading-[18px] text-ink-2 min-[600px]:block"><p>{APK_NOTE}</p><p>{DISCLAIMER}</p></div>
        </main>
        <aside aria-label="Prototype controls" className="rise-late hidden border-line bg-paper p-6 lg:border-l min-[600px]:block max-lg:mx-auto max-lg:max-w-[560px] max-lg:rounded-t-3xl lg:h-dvh lg:overflow-y-auto">
          <Controls step={step} sc={sc} go={go} />
        </aside>
      </div>

      {/* Phones: a chip where the status bar would be, so it never covers the app */}
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Prototype controls"
        className="fixed top-[env(safe-area-inset-top)] left-1/2 z-[60] grid h-12 -translate-x-1/2 place-items-center px-3 text-white outline-offset-[-4px] min-[600px]:hidden">
        <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#2c2c2e] pr-3 pl-2.5 text-[13px] font-medium"><Icon name="tune" size={16} />Prototype</span>
      </button>
      <AnimatePresence>{open && <MobileSheet key="m" onClose={() => setOpen(false)}><Controls step={step} sc={sc} go={go} onPick={() => setOpen(false)} /><p className="pt-4 text-sm text-ink-2">{DISCLAIMER}</p></MobileSheet>}</AnimatePresence>
    </MotionConfig>
  );
}

function MobileSheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const all = ref.current.querySelectorAll<HTMLElement>("button, a[href]");
      const a = all[0], z = all[all.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); before?.focus({ preventScroll: true }); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] min-[600px]:hidden">
      <motion.div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Prototype controls" tabIndex={-1} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.25, ease: [0.05, 0.7, 0.1, 1] }}
        className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-3xl bg-paper p-6 outline-none">
        <button type="button" onClick={onClose} className="absolute top-5 right-4 grid size-12 place-items-center rounded-full" aria-label="Close controls"><Icon name="close" /></button>
        <div className="[&>div>div:first-child]:pr-12">{children}</div>
      </motion.div>
    </div>
  );
}
