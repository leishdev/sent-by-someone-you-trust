"use client";
import { animate, motion, useDragControls, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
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
  text: "text-brand min-h-11 rounded-[22px] py-[11px]",
  danger: "text-danger min-h-11 rounded-[22px] py-[11px]",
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
export function Scroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`noscroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain ${className}`}>{children}</div>;
}
/** iOS navigation bar: round glass back button, title in the middle */
export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useEnv();
  return (
    <header className="grid shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-[18px] pb-2">
      <RoundBtn icon="back" label={t.back} onClick={onBack} />
      <h1 className="t-head text-center">{title}</h1>
    </header>
  );
}
export const Actions = ({ children }: { children: ReactNode }) => <div className="flex shrink-0 flex-col gap-2 px-5 pt-3 pb-2">{children}</div>;

export function Avatar({ group, size = 40, name }: { group?: boolean; size?: number; name?: string }) {
  const [bg, fg] = name ? tintFor(name) : ["var(--divider)", "var(--text-2)"];
  return <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: bg, color: fg }}><Glyph name={group ? "group" : "person"} size={size * 0.62} /></span>;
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
        <div className="relative shrink-0 cursor-grab touch-none px-5 pt-5 pb-1 active:cursor-grabbing" onPointerDown={(e) => { if (!(e.target as Element).closest("button")) drag.start(e); }}>
          <span aria-hidden="true" className="absolute top-[6px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#5a5a5e]" />
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1 pt-2">
              <h2 id={id} className="t-title">{title}</h2>
              {sub && <p className="t-meta mt-1 text-text-2">{sub}</p>}
            </div>
            <RoundBtn icon="close" size={20} label={t.close} onClick={onClose} className="bg-tonal" />
          </div>
        </div>
        <div className="noscroll min-h-0 overflow-y-auto overscroll-contain px-5 pb-[calc(var(--nb)-6px)]">{children}</div>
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
  <Tap className={`t-btn min-h-12 flex-[1_1_120px] rounded-[24px] bg-[#3a3a3c] px-3 py-3 ${danger ? "text-[#ff8a84]" : ""}`} {...p}>{children}</Tap>
);

/* ---------- Small pieces ---------- */
export const InlineError = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="t-body flex gap-2 text-danger"><Glyph name="error" size={20} className="mt-[1px]" /><span>{children}</span></p>
);
export const Success = ({ children }: { children: ReactNode }) => (
  <p className="t-body flex items-start gap-2 text-success"><Glyph name="check" size={20} className="mt-[1px]" /><span>{children}</span></p>
);
/** A message that is ready to send, drawn as the bubble it will become */
export const Quote = ({ children, className = "" }: { children: ReactNode; className?: string }) => <p className={`t-body rounded-[17px] bg-out px-3 py-[7px] ${className}`}>{children}</p>;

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
    <li aria-current={now ? "step" : undefined} className="px-4 py-[13px]">
      <div className="flex items-start gap-3">
        <span className={`t-meta med mt-[-1px] grid size-[calc(24px*var(--ts))] shrink-0 place-items-center rounded-full ${dot}`}>
          {state === "done" ? <Glyph name="check" size={15} className={fresh ? "draw" : ""} /> : n}
        </span>
        <h2 className={`t-body min-w-0 flex-1 ${now ? "med" : state === "todo" ? "text-text-2" : ""}`}>{title}</h2>
        {meta && <span className="t-meta pt-[2px] whitespace-nowrap text-text-2">{meta}</span>}
      </div>
      {now && <Reveal><div className="flex flex-col gap-4 pt-2 pb-1">{children}</div></Reveal>}
    </li>
  );
}

export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col gap-[10px]">
      {rows.map(([k, v]) => <div key={k}><dt className="t-meta text-text-2">{k}</dt><dd className="t-body med break-words">{v}</dd></div>)}
    </dl>
  );
}
