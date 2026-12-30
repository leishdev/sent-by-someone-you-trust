"use client";
import { animate, motion, useDragControls, useMotionValue, useReducedMotion } from "framer-motion";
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
    return () => ro.disconnect();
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
    <header className="grid min-h-[52px] shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-5 pb-2">
      {onBack ? <RoundBtn icon="back" label={t.back} onClick={onBack} /> : <span />}
      {shown === undefined ? <h1 className="t-head text-center">{title}</h1> : <p aria-hidden="true" className={`t-head text-center transition-opacity duration-200 ${shown ? "" : "opacity-0"}`}>{title}</p>}
    </header>
  );
}
export const Actions = ({ children }: { children: ReactNode }) => <div className="flex shrink-0 flex-col gap-2 px-5 pt-3 pb-2">{children}</div>;

/** One layout for a decision, a checklist and a finished task: everything starts at the same height, left-aligned, with the buttons at the bottom.
 *  The bar stays empty until the heading has scrolled away, as on iOS. */
export function Screen({ bar, onBack, mark, heading, sub, children, actions }: { bar?: string; onBack?: () => void; mark?: ReactNode; heading: string; sub?: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  const [away, setAway] = useState(false);
  return (
    <Page>
      <TopBar title={bar ?? heading} onBack={onBack} shown={away} />
      <Scroll className="px-5" onScroll={(y) => setAway(y > (mark ? 100 : 36))}>
        {mark && <div className="pt-3 pb-1">{mark}</div>}
        <h1 className="t-title pt-3">{heading}</h1>
        {sub && <div className="t-body pt-2 text-balance text-text-2">{sub}</div>}
        <div className="pt-6 pb-6">{children}</div>
      </Scroll>
      {actions && <Actions>{actions}</Actions>}
    </Page>
  );
}
export const Tick = () => <span className="grid size-12 place-items-center rounded-full bg-brand text-on-brand"><Glyph name="check" size={28} className="draw" /></span>;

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

/** iOS sheet: inset from the edges, grabber, drag the top down to close */
export function Sheet({ title, sub, children, onClose }: { title: string; sub?: string; children: ReactNode; onClose: () => void }) {
  const { t } = useEnv();
  const id = useId();
  const ref = useDialog(onClose);
  const body = useContain<HTMLDivElement>();
  const drag = useDragControls();
  const y = useMotionValue(0);
  const calm = useReducedMotion();
  return (
    <motion.div className="absolute inset-x-2 bottom-2 z-30 flex max-h-[calc(100%-var(--sb)-12px)] flex-col"
      initial={calm ? { opacity: 0 } : { y: "104%" }} animate={calm ? { opacity: 1 } : { y: 0 }} exit={calm ? { opacity: 0 } : { y: "104%" }} transition={calm ? { duration: 0.15 } : spring(0.4)}>
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} style={{ y }}
        drag="y" dragListener={false} dragControls={drag} dragConstraints={{ top: 0 }} dragElastic={0.04} dragMomentum={false}
        onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose(); else animate(y, 0, spring(0.3)); }}
        className="sheet flex min-h-0 flex-col overflow-hidden bg-sheet">
        <div className="relative shrink-0 cursor-grab touch-none px-5 pt-5 active:cursor-grabbing" onPointerDown={(e) => { if (!(e.target as Element).closest("button")) drag.start(e); }}>
          <span aria-hidden="true" className="absolute top-[6px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#5a5a5e]" />
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1 pt-2">
              <h2 id={id} className="t-title">{title}</h2>
              {sub && <p className="t-body mt-1 text-text-2">{sub}</p>}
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
        {children && <div className="mt-1 px-2 text-text-2">{children}</div>}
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
/** A message that is ready to send, drawn as the bubble it will become */
export const Quote = ({ children, className = "" }: { children: ReactNode; className?: string }) => <p className={`t-body rounded-[17px] bg-out px-3 py-2 ${className}`}>{children}</p>;

/** Opens downwards in 250ms. Grid rows, because the phone is zoomed and a measured height would jump. */
function Reveal({ children }: { children: ReactNode }) {
  const calm = useReducedMotion();
  return <motion.div className="grid" initial={{ gridTemplateRows: calm ? "1fr" : "0fr", opacity: 0 }} animate={{ gridTemplateRows: "1fr", opacity: 1 }} transition={{ duration: calm ? 0.15 : 0.3, ease: [0.3, 0, 0.1, 1] }}><div className="min-h-0 overflow-hidden">{children}</div></motion.div>;
}

/** One row of a checklist: to do, current or done. `fresh` is the row that was just finished, so its tick draws. */
export function Step({ n, state, title, meta, children, fresh }: { n: number; state: "todo" | "now" | "done" | "left"; title: string; meta?: string; children?: ReactNode; fresh?: boolean }) {
  const now = state === "now";
  const dot = state === "done" ? "bg-brand text-on-brand" : now ? "bg-text text-bg" : "bg-[#3a3a3c] text-text";
  return (
    <li aria-current={now ? "step" : undefined} className="px-4 py-4">
      <div className="flex items-start gap-3">
        <span className={`t-sub mt-[-1px] grid size-[calc(24px*var(--ts))] shrink-0 place-items-center rounded-full ${dot}`}>
          {state === "done" ? <Glyph name="check" size={15} className={fresh ? "draw" : ""} /> : n}
        </span>
        <h2 className={`t-body min-w-0 flex-1 ${now ? "med" : state === "todo" ? "text-text-2" : ""}`}>{title}</h2>
        {meta && <span className="t-body whitespace-nowrap text-text-2">{meta}</span>}
      </div>
      {now && <Reveal><div className="flex flex-col gap-4 pt-2">{children}</div></Reveal>}
    </li>
  );
}

/** iOS list: grey label on the left, value on the right */
export function Facts({ rows, className = "" }: { rows: [string, string][]; className?: string }) {
  return (
    <dl className={`facts ${className}`}>
      {rows.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-4 py-3"><dt className="t-body text-text-2">{k}</dt><dd className="t-body ml-auto min-w-0 text-right">{v}</dd></div>)}
    </dl>
  );
}
