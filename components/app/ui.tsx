"use client";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useEnv } from "@/lib/proto";
import { Glyph, tintFor, type GlyphName } from "./ios";

/** iOS spring without bounce */
export const spring = (duration: number) => ({ type: "spring", duration, bounce: 0 }) as const;

/* ---------- Tap: a button that dims while pressed, as on iOS ---------- */
export function Tap({ children, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`press ${className}`} {...p}>{children}</button>;
}

const LOOK = {
  filled: "bg-brand text-on-brand min-h-[50px] rounded-[25px] py-[14px]",
  tonal: "bg-tonal text-on-tonal min-h-[50px] rounded-[25px] py-[14px]",
  text: "text-text-2 font-normal! min-h-11 rounded-[22px] py-[11px]",
  danger: "text-danger font-normal! min-h-11 rounded-[22px] py-[11px]",
};
export function Btn({ kind = "filled", icon, busy, children, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof LOOK; icon?: GlyphName; busy?: boolean }) {
  return (
    <Tap className={`t-btn flex w-full shrink-0 items-center justify-center gap-2 px-4 text-center ${LOOK[kind]} ${className}`} {...p}>
      {busy ? <span className="spin inline-block size-5 rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : icon && <Glyph name={icon} size={20} />}
      <span className="min-w-0">{children}</span>
    </Tap>
  );
}
export function RoundBtn({ icon, label, size = 24, className = "capsule", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: GlyphName; label: string; size?: number }) {
  return <Tap aria-label={label} className={`grid size-11 shrink-0 place-items-center rounded-full ${className}`} {...p}><Glyph name={icon} size={size} className={icon === "back" ? "-ml-0.5" : ""} /></Tap>;
}

/* ---------- Layout ---------- */
export function Page({ children, className = "bg-bg" }: { children: ReactNode; className?: string }) {
  return <div className={`flex h-full flex-col pt-[calc(var(--sb)-5px)] pb-[var(--nb)] ${className}`}>{children}</div>;
}
/** Keeps a scroll inside the phone only while there is something to scroll. Otherwise the page scrolls as usual. */
export function useContain<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => {
      const more = el.scrollHeight > el.clientHeight + 1;
      el.style.overscrollBehaviorY = more ? "contain" : "auto";
      // With nothing to focus inside, the area itself takes focus so the arrow keys can scroll it
      if (more && !el.querySelector("button, a, input")) el.tabIndex = 0; else el.removeAttribute("tabindex");
    };
    const ro = new ResizeObserver(set);
    ro.observe(el);
    [...el.children].forEach((c) => ro.observe(c));
    // Fades the last lines while there is more below, so text is never sliced by the edge
    const more = () => { el.dataset.more = String(el.scrollHeight - el.scrollTop - el.clientHeight > 4 && getComputedStyle(el).flexDirection !== "column-reverse"); };
    el.addEventListener("scroll", more, { passive: true });
    const r2 = new ResizeObserver(more); r2.observe(el); [...el.children].forEach((c) => r2.observe(c));
    return () => { ro.disconnect(); r2.disconnect(); el.removeEventListener("scroll", more); };
  }, []);
  return ref;
}
export function Scroll({ children, className = "", onScroll }: { children: ReactNode; className?: string; onScroll?: (top: number) => void }) {
  const ref = useContain<HTMLDivElement>();
  return <div ref={ref} onScroll={onScroll && ((e) => onScroll(e.currentTarget.scrollTop))} className={`noscroll relative min-h-0 flex-1 overflow-y-auto ${className}`}>{children}</div>;
}
/** iOS navigation bar: round glass back button, title in the middle. `shown` is set when the screen has its own heading. */
export function TopBar({ title, onBack, shown }: { title?: string; onBack?: () => void; shown?: boolean }) {
  const { t } = useEnv();
  return (
    <header className="grid min-h-[52px] shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-4 pb-2">
      {onBack ? <RoundBtn icon="back" label={t.back} onClick={onBack} /> : <span />}
      {shown === undefined ? <h1 className="t-head text-center">{title}</h1> : <p aria-hidden="true" className={`t-head truncate text-center transition-opacity duration-200 ${shown ? "" : "opacity-0"}`}>{title}</p>}
    </header>
  );
}
/** The main button sits at the same height on every screen. The second choice goes under it, and its place is kept when there is none. */
export const Actions = ({ children, note, second }: { children: ReactNode; note?: ReactNode; second?: ReactNode }) => (
  <div className="flex shrink-0 flex-col gap-2 px-4 pt-3 pb-1">{note && <div className="pb-1">{note}</div>}<div data-main>{children}</div><div className="min-h-[calc(22px+22px*var(--ts))]">{second}</div></div>
);

/** The one frame for full screens: a small grey line, the heading, what to read, then the buttons.
 *  The line keeps its height when it is empty, so every heading starts at the same place. Finished screens leave out onBack.
 *  The bar stays empty until the heading has scrolled away, as on iOS. */
export function Screen({ bar, onBack, mark, line, heading, body, children, main, second, note }: { bar?: string; onBack?: () => void; mark?: "done" | "pause"; line?: string; heading: string; body?: ReactNode; children?: ReactNode; main?: ReactNode; second?: ReactNode; note?: ReactNode }) {
  const [away, setAway] = useState(false);
  return (
    <Page>
      <TopBar title={bar ?? heading} onBack={onBack} shown={away} />
      <Scroll key={heading} className="px-4" onScroll={(y) => setAway(y > 60)}>
        <div className="t-sub flex h-[calc(8px+26px*var(--ts))] items-center gap-2 pt-2 text-text-2">
          {mark === "done" && <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-on-brand"><Glyph name="check" size={16} className="draw" /></span>}
          {mark === "pause" && <Glyph name="pause" size={24} className="-ml-1 text-caution" />}
          {line && <p>{line}</p>}
        </div>
        <h1 className="t-title pt-1">{heading}</h1>
        {body && <div className="t-body flex flex-col gap-3 pt-2">{body}</div>}
        {children && <div className="pt-6 pb-6">{children}</div>}
      </Scroll>
      {main && <Actions note={note} second={second}>{main}</Actions>}
    </Page>
  );
}

/** A quiet list of all the steps in one part: done, now, later. Nothing in it can be tapped. */
export function StepList({ title, steps, now, foot }: { title: string; steps: string[]; now: number; foot?: ReactNode }) {
  return (
    <section>
      <h2 className="t-sub med">{title}</h2>
      <ol className="mt-2 flex flex-col gap-2">
        {steps.map((x, i) => (
          <li key={x} aria-current={i === now ? "step" : undefined} className={`t-sub flex gap-2 ${i === now ? "" : "text-text-2"}`}>
            <span className="grid h-[calc(20px*var(--ts))] w-5 shrink-0 place-items-center">{i < now ? <Glyph name="check" size={16} className={`text-brand ${i === now - 1 ? "draw" : ""}`} /> : i + 1}</span>
            <span className="min-w-0">{x}</span>
          </li>
        ))}
      </ol>
      {foot && <p className="t-sub mt-4 text-text-2">{foot}</p>}
    </section>
  );
}

export function Avatar({ group, size = 40, name }: { group?: boolean; size?: number; name?: string }) {
  const [bg, fg] = name ? tintFor(name) : ["var(--divider)", "var(--text-2)"];
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full font-medium" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.44, lineHeight: 1 }}>
      {group ? <Glyph name="group" size={size * 0.6} /> : [...(name ?? "")][0]}
    </span>
  );
}

/* ---------- Inset grouped list ---------- */
export const Group = ({ children, as: As = "div", className = "" }: { children: ReactNode; as?: "div" | "ul" | "ol" | "dl"; className?: string }) => (
  <As className={`group-list overflow-hidden rounded-[26px] bg-bg-2 ${className}`}>{children}</As>
);

/* ---------- Dialogs: focus moves in and stays in ---------- */
function useDialog(onClose?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const { still } = useEnv();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const root = el.closest<HTMLElement>(".screen");
    const a = document.activeElement;
    // Making the screen behind inert drops focus to <body>, so also move in when the app was already in use.
    if (root?.contains(a) || (a === document.body && root?.dataset.used)) el.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current?.();
      if (e.key !== "Tab") return;
      const all = [...el.querySelectorAll<HTMLElement>("button, input, [href], [tabindex='0']")].filter((x) => !x.hasAttribute("disabled"));
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], now = document.activeElement;
      if (e.shiftKey && (now === first || now === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && now === last) { e.preventDefault(); first.focus(); }
    };
    el.addEventListener("keydown", key);
    return () => el.removeEventListener("keydown", key);
  }, [still]);
  return ref;
}

/** Pull a sheet down by its top to close it: far enough, or a quick flick. The library's own drag sometimes missed the finger lifting. */
export function usePull(onClose: () => void) {
  const y = useMotionValue(0);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || e.button > 0 || (e.target as Element).closest("button")) return;
    stop.current?.(); y.stop(); // catching the sheet on its way back
    const el = e.currentTarget, z = el.getBoundingClientRect().height / el.offsetHeight || 1; // the phone may be drawn smaller
    const from = e.clientY / z - y.get();
    // When the finger moved, not when a busy phone got round to it
    let seen: [number, number][] = [[e.timeStamp, y.get()]];
    const move = (m: PointerEvent) => {
      if (!m.isPrimary) return;
      const d = m.clientY / z - from;
      y.set(d < 0 ? d * 0.04 : d);
      seen = [...seen.filter(([t], i) => m.timeStamp - t < 100 || i === seen.length - 1), [m.timeStamp, d]];
    };
    const end = (m: PointerEvent) => {
      if (!m.isPrimary) return;
      stop.current?.();
      const d = m.clientY / z - from, [t0, d0] = seen[0], [t1, d1] = seen[seen.length - 1];
      const speed = m.timeStamp - t1 > 100 ? 0 : ((d1 - d0) / Math.max(8, t1 - t0)) * 1000; // a pause before lifting is not a flick
      if (m.type === "pointerup" && (d > 110 || (d > 24 && speed > 350))) onClose(); else animate(y, 0, spring(0.3));
    };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
    stop.current = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); };
  };
  return { y, onPointerDown };
}

/** iOS sheet: inset from the edges, grabber, drag the top down to close */
export function Sheet({ title, sub, children, onClose }: { title: string; sub?: string; children: ReactNode; onClose: () => void }) {
  const { t } = useEnv();
  const id = useId();
  const ref = useDialog(onClose);
  const body = useContain<HTMLDivElement>();
  const { y, onPointerDown } = usePull(onClose);
  const calm = useReducedMotion();
  return (
    <motion.div className="absolute inset-x-2 bottom-2 z-30 flex max-h-[calc(100%-var(--sb)-12px)] flex-col"
      initial={calm ? { opacity: 0 } : { y: "104%" }} animate={calm ? { opacity: 1 } : { y: 0 }} exit={calm ? { opacity: 0 } : { y: "104%" }} transition={calm ? { duration: 0.15 } : spring(0.4)}>
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} style={{ y }}
        className="sheet flex min-h-0 flex-col overflow-hidden bg-sheet">
        <div className="relative shrink-0 cursor-grab touch-none select-none px-5 pt-5 active:cursor-grabbing" onPointerDown={onPointerDown}>
          <span aria-hidden="true" className="absolute top-[6px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#5a5a5e]" />
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1 pt-2">
              <h2 id={id} className="t-title">{title}</h2>
              {sub && <p className="t-sub mt-1 text-text-2">{sub}</p>}
            </div>
            <RoundBtn icon="close" size={20} label={t.close} onClick={onClose} className="bg-tonal" />
          </div>
        </div>
        <div className="noscroll min-h-0 overflow-y-auto px-5 pb-[max(16px,calc(var(--nb)-6px))]" ref={body}>{children}</div>
      </motion.div>
    </motion.div>
  );
}
export function Scrim({ onClick }: { onClick?: () => void }) {
  return <motion.div aria-hidden="true" onClick={onClick} className="absolute inset-0 z-20 bg-[var(--scrim)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />;
}
/** iOS alert */
export function Alert({ title, children, actions, onClose }: { title: ReactNode; children?: ReactNode; actions: ReactNode; onClose?: () => void }) {
  const id = useId();
  const ref = useDialog(onClose);
  return (
    <div className="absolute inset-0 z-30 grid place-items-center px-[46px]">
      <motion.div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
        initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={spring(0.25)}
        className="noscroll max-h-[calc(100%-120px)] w-full overflow-y-auto rounded-[34px] bg-[#242426] p-4">
        <h2 id={id} className="t-head px-2 pt-2">{title}</h2>
        {children && <div className="mt-1 px-2">{children}</div>}
        <div className="mt-5 flex flex-wrap gap-2">{actions}</div>
      </motion.div>
    </div>
  );
}
export const AlertBtn = ({ children, danger, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) => (
  <Tap className={`t-btn min-h-12 flex-[1_1_100px] rounded-[24px] bg-[#3a3a3c] px-3 py-3 ${danger ? "text-[#ff8a84]" : ""}`} {...p}>{children}</Tap>
);

/* ---------- Small pieces ---------- */
export const InlineError = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="t-body flex gap-2 text-danger"><Glyph name="error" size={20} className="mt-px" /><span>{children}</span></p>
);
/** A message about to be sent, drawn as the bubble it will become: WhatsApp's green, or grey for an SMS */
export const Quote = ({ children, sms, className = "" }: { children: ReactNode; sms?: boolean; className?: string }) => <p className={`t-body rounded-[17px] px-3 py-2 ${sms ? "bg-sms" : "bg-out"} ${className}`}>{children}</p>;

/** iOS list: grey label on the left, value on the right */
export function Facts({ rows, className = "" }: { rows: [string, string][]; className?: string }) {
  return (
    <dl className={`facts ${className}`}>
      {rows.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-4 py-3"><dt className="t-body text-text-2">{k}</dt><dd className="t-body ml-auto min-w-0 text-right">{v}</dd></div>)}
    </dl>
  );
}
