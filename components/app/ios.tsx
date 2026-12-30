import type { ReactNode } from "react";
/** Our own line icons, drawn to iOS weight. Not taken from WhatsApp or SF Symbols. Phone handset path: Feather (MIT). */
const P = {
  back: <path d="M15 4.5 7.5 12l7.5 7.5" strokeWidth="2.2" />,
  video: <><rect x="2" y="6" width="14" height="12" rx="3.2" /><path d="m16 11 4.6-3.3c.6-.4 1.4 0 1.4.8v7c0 .8-.8 1.2-1.4.8L16 13" /></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" transform="translate(1 1) scale(.92)" />,
  plus: <path d="M12 3.5v17M3.5 12h17" strokeWidth="2" />,
  sticker: <path d="M20.5 13V8a4.5 4.5 0 0 0-4.500-4.500H8A4.500 4.500 0 0 0 3.500 8v8A4.500 4.500 0 0 0 8 20.500h5ZM20.500 13H17a4 4 0 0 0-4 4v3.500" />,
  camera: <><path d="M3 9.500A2.500 2.500 0 0 1 5.500 7h1.700l1.300-2.200c.3-.5.800-.8 1.400-.8h4.200c.6 0 1.100.3 1.400.8L16.800 7h1.700A2.500 2.500 0 0 1 21 9.500v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500Z" /><circle cx="12" cy="13.200" r="3.800" /></>,
  mic: <><rect x="8.800" y="2.500" width="6.400" height="12" rx="3.200" fill="currentColor" stroke="none" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500" strokeWidth="2" /></>,
  lock: <><rect x="5" y="10.500" width="14" height="10" rx="2.500" fill="currentColor" stroke="none" /><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3" strokeWidth="2" /></>,
  apps: <g fill="currentColor" stroke="none">{[4, 13.500].flatMap((x) => [4, 13.500].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="6.500" height="6.500" rx="1.800" />))}</g>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1.500" /><path d="M4.500 9v9A2 2 0 0 0 6.500 20h11a2 2 0 0 0 2-2V9M10 13h4" /></>,
  blocked: <><circle cx="12" cy="12" r="8.500" /><path d="m6 6 12 12" /></>,
  play: <path d="M8 5.500v13l11-6.500Z" fill="currentColor" />,
};
export type GlyphName = keyof typeof P;
export function Glyph({ name, size = 24, className = "" }: { name: GlyphName; size?: number; className?: string }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>{P[name]}</svg>;
}
export function Ticks({ read }: { read?: boolean }) {
  return <svg viewBox="0 0 18 11" width="16" height="10" fill="none" stroke={read ? "#53bdeb" : "currentColor"} strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d="m1 6 3.500 3.700L12 1M8 9l.700.700L16.500 1" /></svg>;
}
/** A page with a folded corner, for documents. */
export function DocIcon({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span aria-hidden="true" className="relative grid h-10 w-8 shrink-0 place-items-end justify-center">
      <svg viewBox="0 0 32 40" className="absolute inset-0 size-full"><path d="M4.500 0H21l11 11v24.500a4.500 4.500 0 0 1-4.500 4.500h-23A4.500 4.500 0 0 1 0 35.500v-31A4.500 4.500 0 0 1 4.500 0Z" fill={tone} /><path d="M21 0l11 11h-7.500A3.500 3.500 0 0 1 21 7.500Z" fill="#fff" opacity=".4" /></svg>
      <span className="relative pb-1.5 text-[10px] leading-3 font-bold tracking-[0.01em] text-white">{children}</span>
    </span>
  );
}
export function StatusIcons({ offline }: { offline: boolean }) {
  return (
    <span className="flex items-center gap-[6px]">
      <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor"><rect y="8" width="3.200" height="4" rx="1" /><rect x="5.200" y="5.500" width="3.200" height="6.500" rx="1" /><rect x="10.400" y="2.800" width="3.200" height="9.200" rx="1" /><rect x="15.600" width="3.200" height="12" rx="1" /></svg>
      {!offline && <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="2.100"><path d="M1 4.300a10.700 10.700 0 0 1 15 0M3.700 7.100a6.900 6.900 0 0 1 9.600 0" /><path d="M8.500 12 6 9.400a3.600 3.600 0 0 1 5 0Z" fill="currentColor" stroke="none" /></svg>}
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="17" height="9" rx="2.500" fill="currentColor" /><path d="M25 4.500v4c.9-.3 1.500-1.100 1.500-2s-.6-1.700-1.500-2Z" fill="currentColor" opacity=".45" /></svg>
    </span>
  );
}
