"use client";
import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";
import { useEnv } from "@/lib/proto";

/* Material emphasised-decelerate */
export const EASE = [0.05, 0.7, 0.1, 1] as const;

/* ---------- Tap: a button with a ripple ---------- */
export function Tap({ children, className = "", onPointerDown, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const [dots, setDots] = useState<{ id: number; x: number; y: number; r: number }[]>([]);
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const r = Math.hypot(el.offsetWidth, el.offsetHeight);
    const direct = e.target === el;
    const x = direct ? e.nativeEvent.offsetX : el.offsetWidth / 2;
    const y = direct ? e.nativeEvent.offsetY : el.offsetHeight / 2;
    setDots((d) => [...d.slice(-2), { id: Date.now() + Math.random(), x, y, r }]);
    onPointerDown?.(e);
  };
  return (
    <button type="button" className={`ripple ${className}`} onPointerDown={down} {...p}>
      {children}
      {dots.map((d) => (
        <span key={d.id} className="ripple-dot" style={{ left: d.x - d.r, top: d.y - d.r, width: d.r * 2, height: d.r * 2 }}
          onAnimationEnd={() => setDots((a) => a.filter((x) => x.id !== d.id))} />
      ))}
    </button>
  );
}

const LOOK = {
  filled: "bg-brand text-on-brand min-h-[52px] rounded-[26px] py-3",
  tonal: "bg-tonal text-on-tonal min-h-[52px] rounded-[26px] py-3",
  text: "text-brand min-h-12 rounded-[24px] py-2",
  danger: "text-danger min-h-12 rounded-[24px] py-2",
};
export function Btn({ kind = "filled", icon, busy, children, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof LOOK; icon?: IconName; busy?: boolean }) {
  return (
    <Tap className={`t-btn flex w-full shrink-0 items-center justify-center gap-2 px-4 text-center ${LOOK[kind]} ${className}`} {...p}>
      {busy ? <span className="spin inline-block size-5 rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : icon && <Icon name={icon} size={20} />}
      <span>{children}</span>
    </Tap>
  );
}

export function IconBtn({ icon, label, className = "", size = 24, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; size?: number }) {
  return (
    <Tap aria-label={label} className={`grid size-12 shrink-0 place-items-center rounded-full ${className}`} {...p}>
      <Icon name={icon} size={size} />
    </Tap>
  );
}

/* ---------- Layout ---------- */
export function Page({ children, className = "bg-bg" }: { children: ReactNode; className?: string }) {
  return <div className={`flex h-full flex-col pt-[var(--sb)] pb-[var(--nb)] ${className}`}>{children}</div>;
}
export function Scroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`noscroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain ${className}`}>{children}</div>;
}
export function TopBar({ title, onBack, danger }: { title: string; onBack: () => void; danger?: boolean }) {
  const { t } = useEnv();
  return (
    <header className="flex min-h-14 shrink-0 items-center gap-1 px-1 py-1">
      <IconBtn icon="arrow_back" label={t.back} onClick={onBack} />
      <h1 className={`t-head min-w-0 flex-1 pr-3 ${danger ? "text-danger" : ""}`}>{title}</h1>
    </header>
  );
}
export const Actions = ({ children }: { children: ReactNode }) => <div className="flex shrink-0 flex-col gap-2 px-4 pt-3 pb-4">{children}</div>;

export function Avatar({ group, size = 40, tone = "bg-divider" }: { group?: boolean; size?: number; tone?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${tone} text-text-2`} style={{ width: size, height: size }}>
      <Icon name={group ? "group" : "person"} size={size * 0.6} />
    </span>
  );
}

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

export function Sheet({ title, sub, children, onClose }: { title: string; sub?: string; children: ReactNode; onClose: () => void }) {
  const id = useId();
  const ref = useDialog(onClose);
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
      initial={{ y: "100%", opacity: 0.6 }} animate={{ y: 0, opacity: 1, transition: { duration: 0.25, ease: EASE } }} exit={{ y: "100%", opacity: 0, transition: { duration: 0.16, ease: [0.3, 0, 0.8, 0.15] } }}
      className="noscroll absolute inset-x-0 bottom-0 z-30 max-h-[calc(100%-var(--sb)-8px)] overflow-y-auto rounded-t-[28px] bg-sheet px-6 pb-[calc(var(--nb)+12px)] shadow-[0_-2px_16px_rgb(0_0_0/0.14)]">
      <div className="mx-auto mt-3 mb-5 h-1 w-8 rounded-full bg-text-2 opacity-40" />
      <h2 id={id} className="t-title">{title}</h2>
      {sub && <p className="t-meta mt-1 text-text-2">{sub}</p>}
      {children}
    </motion.div>
  );
}
export function Scrim({ onClick }: { onClick?: () => void }) {
  return <motion.div aria-hidden="true" onClick={onClick} className="absolute inset-0 z-20 bg-[var(--scrim)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />;
}
export function Alert({ title, children, actions, onClose }: { title: ReactNode; children?: ReactNode; actions: ReactNode; onClose?: () => void }) {
  const id = useId();
  const ref = useDialog(onClose);
  return (
    <div className="absolute inset-0 z-30 grid place-items-center px-6">
      <motion.div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
        initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { duration: 0.2, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}
        className="noscroll max-h-[calc(100%-96px)] w-full overflow-y-auto rounded-[28px] bg-sheet p-6 pb-4 shadow-[0_8px_28px_rgb(0_0_0/0.24)]">
        <h2 id={id} className="t-title">{title}</h2>
        {children}
        <div className="mt-4 -mr-2 flex flex-wrap justify-end gap-2">{actions}</div>
      </motion.div>
    </div>
  );
}
export const AlertBtn = ({ children, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <Tap className="t-btn min-h-12 rounded-[24px] px-4 text-brand" {...p}>{children}</Tap>
);

/* ---------- Small pieces ---------- */
export function InlineError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="t-body flex gap-2 text-danger">
      <Icon name="error" size={20} className="mt-[1px]" /><span>{children}</span>
    </p>
  );
}
export function Success({ children }: { children: ReactNode }) {
  return (
    <p className="t-body flex items-start gap-2 rounded-lg bg-success-bg px-3 py-3 text-success">
      <Icon name="check" size={20} className="mt-[1px]" /><span>{children}</span>
    </p>
  );
}
export function Quote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`t-body rounded-lg rounded-tr-none bg-out px-3 py-2 ${className}`}>{children}</p>;
}

/** One step of a checklist: collapsed, current or done. */
export function Step({ n, state, title, meta, children }: { n: number; state: "todo" | "now" | "done" | "left"; title: string; meta?: string; children?: ReactNode }) {
  const now = state === "now";
  const dot = state === "done" ? "bg-success-bg text-success" : now ? "bg-text text-bg" : "bg-divider text-text";
  return (
    <li aria-current={now ? "step" : undefined} className={now ? "my-2 rounded-2xl bg-bg-2 p-4" : "px-4 py-3"}>
      <div className="flex items-start gap-3">
        <span className={`t-meta med mt-[-1px] grid size-[calc(24px*var(--ts))] shrink-0 place-items-center rounded-full ${dot}`}>
          {state === "done" ? <Icon name="check" size={16} /> : n}
        </span>
        <h2 className={`t-body min-w-0 flex-1 ${now ? "med" : ""}`}>{title}</h2>
        {meta && <span className="t-meta pt-[2px] whitespace-nowrap text-text-2">{meta}</span>}
      </div>
      {now && <div className="mt-2 flex flex-col gap-4">{children}</div>}
    </li>
  );
}

export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows.map(([k, v]) => (
        <div key={k}><dt className="t-meta text-text-2">{k}</dt><dd className="t-body med break-words">{v}</dd></div>
      ))}
    </dl>
  );
}

export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-14 w-full items-center justify-between gap-4 text-left">
      <span className="t-body">{label}</span>
      <span aria-hidden="true" className={`relative h-8 w-[52px] shrink-0 rounded-full border-2 transition-colors ${on ? "border-brand bg-brand" : "border-text-2 bg-bg-2"}`}>
        <span className={`absolute top-1/2 rounded-full transition-all duration-200 ${on ? "left-[22px] size-6 -translate-y-1/2 bg-on-brand" : "left-[6px] size-4 -translate-y-1/2 bg-text-2"}`} />
      </span>
    </button>
  );
}
