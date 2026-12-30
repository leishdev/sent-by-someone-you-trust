"use client";
import { animate, AnimatePresence, motion, MotionConfig, useDragControls, useMotionValue } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { Glyph } from "@/components/app/ios";
import { spring } from "@/components/app/ui";
import { Controls } from "@/components/Controls";
import { PhoneStage } from "@/components/PhoneStage";
import { APK_NOTE, DISCLAIMER } from "@/components/Site";
import { DEFAULTS, HANDOFF, STEPS, stepHref, type Scenario } from "@/data/flows";
import { scenarioFromQuery, usePrefs, type Go } from "@/lib/proto";

/** The /app shell. The phone stays mounted while the URL follows each step. */
export function Prototype() {
  const path = usePathname();
  const id = path.split("/").pop() ?? "b1";
  const step = STEPS[id] ? id : "b1";
  const prefs = usePrefs();
  const [sc, setSc] = useState<Scenario>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [soft, setSoft] = useState(true); // cross-fade when the change comes from outside the phone
  const now = useRef(sc);

  const put = useCallback((s: Scenario) => { now.current = s; setSc(s); }, []);
  useEffect(() => {
    const sync = () => { setSoft(true); put(scenarioFromQuery(location.search)); };
    sync();
    addEventListener("popstate", sync);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => removeEventListener("popstate", sync);
  }, [put]);
  useEffect(() => { try { localStorage.setItem("sbsyt-last", step); } catch { /* fine */ } }, [step]);

  const move = useCallback((s: string, patch: Partial<Scenario> | undefined, fade: boolean) => {
    const next = patch ? { ...now.current, ...patch } : now.current;
    if (patch) put(next);
    setSoft(fade);
    history.pushState(null, "", stepHref(s, next));
  }, [put]);
  const go = useCallback<Go>((s, patch) => move(s, patch, false), [move]);
  const jump = useCallback<Go>((s, patch) => move(s, patch, true), [move]);
  const hand = HANDOFF[step];
  const next = hand?.next;
  const note = hand && (
    <>
      <span className="mr-3">{hand.text}</span>
      {next && <button type="button" onClick={() => jump(next.step)} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline underline-offset-4">{next.label}<Glyph name="arrow" size={16} /></button>}
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-paper lg:grid lg:h-dvh lg:grid-cols-[1fr_340px] lg:overflow-hidden">
        <main className="flex flex-col items-center min-[600px]:min-h-dvh min-[600px]:gap-7 min-[600px]:pt-10">
          <div className="stage-live rise">
            <PhoneStage><AppScreen step={step} sc={sc} go={go} soft={soft} {...prefs} /></PhoneStage>
          </div>
          <div className="rise-late hidden max-w-[640px] px-6 pb-3 text-center text-[13px] leading-[18px] text-ink-2 min-[600px]:block">
            <div aria-live="polite">{hand ? <div className="-mt-3 mb-1 flex min-h-11 flex-wrap items-center justify-center text-[15px] leading-5 text-ink">{note}</div> : <p>{APK_NOTE}</p>}</div>
            <p>{DISCLAIMER}</p>
          </div>
        </main>
        <aside aria-label="Prototype controls" className="rise-late hidden bg-paper px-8 py-7 lg:block lg:h-dvh lg:overflow-y-auto">
          <Controls step={step} sc={sc} go={jump} />
        </aside>
      </div>

      {/* Phones: what happens after WhatsApp, as a card on top of the screen that is clearly not part of it */}
      <AnimatePresence>
        {hand && <motion.div key={step} role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring(0.3)}
          className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+104px)] z-[55] rounded-[20px] bg-paper px-4 py-3 text-[15px] leading-5 text-ink min-[600px]:hidden">{note}</motion.div>}
      </AnimatePresence>

      {/* Below 1024px the controls live behind one button. On phones it sits where the status bar would be. */}
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Prototype controls"
        className="fixed top-[env(safe-area-inset-top)] left-1/2 z-[60] grid h-12 -translate-x-1/2 place-items-center px-3 text-white outline-offset-[-4px] min-[600px]:top-3 min-[600px]:right-3 min-[600px]:left-auto min-[600px]:translate-x-0 min-[600px]:text-ink lg:hidden">
        <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#2c2c2e] pr-3 pl-2.5 text-[13px] font-medium min-[600px]:h-9 min-[600px]:bg-ink/8 min-[600px]:text-[15px]"><Glyph name="sliders" size={17} />Prototype</span>
      </button>
      <AnimatePresence>{open && <ControlSheet key="m" onClose={() => setOpen(false)}><Controls step={step} sc={sc} go={jump} onPick={() => setOpen(false)} /><p className="border-t border-line pt-4 text-sm text-ink-2">{DISCLAIMER}</p></ControlSheet>}</AnimatePresence>
    </MotionConfig>
  );
}

function ControlSheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const y = useMotionValue(0);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const all = [...ref.current.querySelectorAll<HTMLElement>("button, a[href]")].filter((x) => x.offsetParent);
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
          drag="y" dragListener={false} dragControls={drag} dragConstraints={{ top: 0 }} dragElastic={0.04} dragMomentum={false}
          onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose(); else animate(y, 0, spring(0.3)); }}
          className="flex max-h-[86dvh] flex-col rounded-t-[32px] bg-paper outline-none">
          <div className="relative flex h-14 shrink-0 cursor-grab touch-none items-end justify-end px-3" onPointerDown={(e) => { if (!(e.target as Element).closest("button")) drag.start(e); }}>
            <span aria-hidden="true" className="absolute top-[6px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#c4c4c8]" />
            <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-ink/7" aria-label="Close controls"><Glyph name="close" size={18} /></button>
          </div>
          <div className="overflow-y-auto overscroll-contain px-6 pb-[calc(env(safe-area-inset-bottom)+24px)]">{children}</div>
        </motion.div>
      </motion.div>
    </div>
  );
}
