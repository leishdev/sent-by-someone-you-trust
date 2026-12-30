"use client";
import { animate, AnimatePresence, motion, MotionConfig, useDragControls, useMotionValue } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { Glyph } from "@/components/app/ios";
import { spring } from "@/components/app/ui";
import { Controls } from "@/components/Controls";
import { PhoneStage } from "@/components/PhoneStage";
import { APK_NOTE, DISCLAIMER, SiteNav } from "@/components/Site";
import { DEFAULTS, ONWARD, STEPS, stepHref, why, type Scenario } from "@/data/flows";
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
    // Earlier versions installed a service worker. Take it away again.
    navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
    return () => removeEventListener("popstate", sync);
  }, [put]);

  const move = useCallback((s: string, patch: Partial<Scenario> | undefined, fade: boolean) => {
    const next = patch ? { ...now.current, ...patch } : now.current;
    if (patch) put(next);
    setSoft(fade);
    history.pushState(null, "", stepHref(s, next));
  }, [put]);
  const go = useCallback<Go>((s, patch) => move(s, patch, false), [move]);
  const jump = useCallback<Go>((s, patch) => move(s, patch, true), [move]);
  const line = why(step, sc);
  const on = ONWARD[step];
  const onward = on && (
    <button type="button" onClick={() => jump(on.step)} className="inline-flex min-h-11 items-center gap-2 font-medium text-ink underline underline-offset-4">{on.label}<Glyph name="arrow" size={16} /></button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-paper lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden">
        <header className="hidden min-[600px]:block"><SiteNav here="/app" /></header>
        <div className="lg:flex lg:min-h-0 lg:flex-1 lg:justify-center lg:gap-4">
          <main className="flex flex-col items-center min-[600px]:pt-6 lg:w-[480px]">
            <div className="stage-live rise">
              <PhoneStage><AppScreen step={step} sc={sc} go={go} soft={soft} {...prefs} /></PhoneStage>
            </div>
            <div className="rise-late hidden w-full max-w-[480px] px-1 pt-4 pb-3 text-center min-[600px]:block">
              <p aria-live="polite" className="text-[15px] leading-5 text-balance text-ink">{line}</p>
              {onward && <div className="-mb-2">{onward}</div>}
              <p className="mt-2 text-[13px] leading-[18px] text-balance text-ink-2">{APK_NOTE} {DISCLAIMER}</p>
            </div>
          </main>
          <aside aria-label="Prototype controls" className="rise-late hidden w-[300px] overflow-y-auto px-1 pt-6 pb-6 lg:block">
            <Controls step={step} sc={sc} go={jump} />
          </aside>
        </div>
      </div>

      {on && <Caption key={step}>{step === "a2" && <span className="mr-3">{line}</span>}{onward}</Caption>}
      <OpenControls step={step} onClick={() => setOpen(true)} />
      <AnimatePresence>{open && <ControlSheet key="m" onClose={() => setOpen(false)}><Controls step={step} sc={sc} go={jump} onPick={() => setOpen(false)} /><p className="border-t border-line pt-4 text-[13px] leading-[18px] text-ink-2">{DISCLAIMER}</p></ControlSheet>}</AnimatePresence>
    </MotionConfig>
  );
}

/** Phones only: a slim bar in the site's own style. The app gets shorter by the same amount, so nothing is covered. */
function Caption({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--cap", `${ref.current?.offsetHeight ?? 0}px`));
    ro.observe(ref.current!);
    return () => { ro.disconnect(); root.style.removeProperty("--cap"); };
  }, []);
  return <div ref={ref} role="status" className="fixed inset-x-0 bottom-0 z-[55] bg-paper px-4 pt-2 pb-[max(4px,env(safe-area-inset-bottom))] text-[13px] leading-[18px] text-ink min-[600px]:hidden">{children}</div>;
}

/** Below 1024px the controls sit behind one small round button, lower right. It moves up until it covers nothing. */
function OpenControls({ step, onClick }: { step: string; onClick: () => void }) {
  const [at, setAt] = useState<{ bottom: number; right: number } | null>(null);
  useEffect(() => {
    if (innerWidth >= 600) { setAt({ bottom: 16, right: 12 }); return; }
    let id = 0;
    const place = () => {
      const w = innerWidth, h = innerHeight, S = 44, x = w - 12 - S;
      const hits = (list: DOMRect[], left: number, top: number) => list.some((r) => r.top < top + S + 4 && r.bottom > top - 4 && r.left < left + S + 4 && r.right > left - 4);
      const rects = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter((e) => !e.closest("[inert], [aria-hidden=true]")).filter((e) => e.tagName === "BUTTON" || e.tagName === "A" || e.textContent).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
      const controls = rects(".stage-live :is(button, a, [role=switch])"), text = rects(".stage-live :is(p, h1, h2, dt, dd, li, span, .t-body)").filter((r) => r.height < 200);
      const free = (list: DOMRect[]) => {
        for (let b = 64; b < h - 120; b += 4) if (!hits(list, x, h - b - S)) return { bottom: b, right: 12 };
        return null;
      };
      // A screen full of text leaves no gap lower right: use the empty space in the top bar
      const bar = () => { for (let r = 12; r < w - 56; r += 4) if (!hits(controls, w - r - S, 12)) return { bottom: h - 8 - S, right: r }; return null; };
      setAt(free([...controls, ...text]) ?? bar() ?? free(controls) ?? { bottom: 64, right: 12 });
    };
    const soon = (ms = 450) => { clearTimeout(id); id = window.setTimeout(place, ms); };
    const scrolled = () => soon(150);
    setAt(null); soon();
    addEventListener("resize", scrolled); document.addEventListener("scroll", scrolled, true);
    return () => { clearTimeout(id); removeEventListener("resize", scrolled); document.removeEventListener("scroll", scrolled, true); };
  }, [step]);
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-label="Prototype controls" style={at ?? { bottom: 64, right: 12 }}
      className={`fixed z-[60] grid size-11 place-items-center rounded-full bg-paper text-ink transition-opacity duration-200 min-[600px]:bg-ink min-[600px]:text-white lg:hidden ${at === null ? "opacity-0" : ""}`}>
      <Glyph name="sliders" size={20} />
    </button>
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
