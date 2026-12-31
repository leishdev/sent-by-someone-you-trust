import type { ReactNode } from "react";
/** Our own line icons, drawn to iOS weight. Not taken from WhatsApp or SF Symbols. Phone handset path: Feather (MIT). */
const HANDSET = "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z";
const P = {
  back: <path d="M15 4.5 7.5 12l7.5 7.5" strokeWidth="2.2" />,
  video: <><rect x="2" y="6" width="14" height="12" rx="3.2" /><path d="m16 11 4.6-3.3c.6-.4 1.4 0 1.4.8v7c0 .8-.8 1.2-1.4.8L16 13" /></>,
  phone: <path d={HANDSET} transform="translate(1 1) scale(.92)" />,
  plus: <path d="M12 3.5v17M3.5 12h17" strokeWidth="2" />,
  sticker: <path d="M20.5 13V8a4.5 4.5 0 0 0-4.500-4.500H8A4.500 4.500 0 0 0 3.500 8v8A4.500 4.500 0 0 0 8 20.500h5ZM20.500 13H17a4 4 0 0 0-4 4v3.500" />,
  camera: <><path d="M3 9.500A2.500 2.500 0 0 1 5.500 7h1.700l1.300-2.200c.3-.5.800-.8 1.400-.8h4.200c.6 0 1.100.3 1.400.8L16.800 7h1.700A2.500 2.500 0 0 1 21 9.500v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500Z" /><circle cx="12" cy="13.200" r="3.800" /></>,
  mic: <><rect x="8.800" y="2.500" width="6.400" height="12" rx="3.200" fill="currentColor" stroke="none" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500" strokeWidth="2" /></>,
  lock: <><rect x="5" y="10.500" width="14" height="10" rx="2.500" fill="currentColor" stroke="none" /><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3" strokeWidth="2" /></>,
  apps: <g fill="currentColor" stroke="none">{[4, 13.500].flatMap((x) => [4, 13.500].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="6.500" height="6.500" rx="1.800" />))}</g>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1.500" /><path d="M4.500 9v9A2 2 0 0 0 6.500 20h11a2 2 0 0 0 2-2V9M10 13h4" /></>,
  blocked: <><circle cx="12" cy="12" r="8.500" /><path d="m6 6 12 12" /></>,
  play: <path d="M8 5.500v13l11-6.500Z" fill="currentColor" />,
  close: <path d="m6 6 12 12M18 6 6 18" strokeWidth="2.2" />,
  check: <path d="m5 12.500 4.700 4.700L19 7.500" strokeWidth="2.6" pathLength="1" />,
  chevron: <path d="m9 5 7 7-7 7" strokeWidth="2.2" />,
  arrow: <path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" strokeWidth="1.900" />,
  person: <g fill="currentColor" stroke="none"><circle cx="12" cy="8" r="4.200" /><path d="M4 19.300c0-3.500 3.600-5.600 8-5.600s8 2.100 8 5.600c0 .7-.5 1.200-1.200 1.200H5.200c-.7 0-1.200-.5-1.200-1.200Z" /></g>,
  group: <g fill="currentColor" stroke="none"><circle cx="9" cy="8.500" r="3.500" /><path d="M2.500 18.600c0-3 2.900-4.800 6.500-4.800s6.500 1.800 6.500 4.800c0 .6-.4.900-.9.900H3.400c-.5 0-.9-.3-.9-.9Z" /><circle cx="16.800" cy="9.300" r="2.700" /><path d="M17 18.600h3.700c.5 0 .8-.3.800-.8 0-2.500-2.200-4-4.900-4-.6 0-1.100.1-1.600.2 1.300 1.100 2 2.600 2 4.600Z" /></g>,
  call: <path d={HANDSET} fill="currentColor" stroke="none" transform="translate(1 1) scale(.92)" />,
  end: <path d={HANDSET} fill="currentColor" stroke="none" transform="rotate(135 12 12) translate(1 1) scale(.92)" />,
  message: <path d="M12 4c5 0 9 3.200 9 7.400s-4 7.400-9 7.400c-1 0-2-.1-2.900-.4L4.600 20.300l1.100-3.400C4 15.500 3 13.600 3 11.400 3 7.200 7 4 12 4Z" />,
  clock: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7v5.200l3.300 2" /></>,
  error: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500v5.200M12 16.300v.1" strokeWidth="2" /></>,
  shield: <><path d="m12 3 7.500 2.800v5.400c0 4.700-3.100 8-7.500 9.800-4.400-1.800-7.500-5.100-7.500-9.800V5.800Z" /><path d="M12 8v4.500M12 15.800v.1" strokeWidth="2" /></>,
  pause: <path d="M8.500 6v12M15.500 6v12" strokeWidth="3.200" />,
  desktop: <><rect x="3" y="4" width="18" height="12.500" rx="2" /><path d="M8.500 20.500h7M12 16.500v4" /></>,
  laptop: <><rect x="4.500" y="5" width="15" height="10.500" rx="1.800" /><path d="M2 19h20" /></>,
  backspace: <path d="M9 5.500h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9L3 12Zm2.500 4 5 5m0-5-5 5" />,
  speaker: <><path d="M4 9.300v5.400h3.400l4.600 4V5.300l-4.600 4Z" fill="currentColor" /><path d="M15.300 9.200a4.300 4.300 0 0 1 0 5.600M18 6.500a8 8 0 0 1 0 11" strokeWidth="2" /></>,
  muted: <><path d="M8.800 9V5.700a3.200 3.200 0 0 1 6.400 0v5.600M13.800 14a3.200 3.200 0 0 1-5-2.600M5.500 11.500a6.500 6.500 0 0 0 10.300 5.300M18.500 11.500c0 1-.2 1.900-.600 2.700M12 18v3.500M4 3.500l16 17" strokeWidth="1.900" /></>,
  keypad: <g fill="currentColor" stroke="none">{[5.500, 12, 18.500].flatMap((x) => [5.500, 12, 18.500].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.100" />))}</g>,
  addPerson: <><g fill="currentColor" stroke="none"><circle cx="9.500" cy="8" r="3.900" /><path d="M2 18.900c0-3.300 3.400-5.200 7.500-5.200s7.500 1.900 7.500 5.200c0 .7-.5 1.100-1.100 1.100H3.100c-.6 0-1.100-.4-1.100-1.100Z" /></g><path d="M19 7v6M16 10h6" strokeWidth="2" /></>,
  dots: <g fill="currentColor" stroke="none"><circle cx="5.500" cy="12" r="1.800" /><circle cx="12" cy="12" r="1.800" /><circle cx="18.500" cy="12" r="1.800" /></g>,
  cameraFill: <path fillRule="evenodd" fill="currentColor" stroke="none" d="M8.300 4.800C8.600 4.300 9.200 4 9.800 4h4.400c.6 0 1.200.3 1.500.8L17 7h1.500A2.500 2.500 0 0 1 21 9.500v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500v-8A2.500 2.500 0 0 1 5.500 7H7Zm3.700 3.900a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9Zm0 1.700a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600Z" />,
  search: <><circle cx="10.500" cy="10.500" r="6.300" /><path d="m20 20-4.900-4.900" /></>,
  updates: <><circle cx="12" cy="12" r="4.600" /><circle cx="12" cy="12" r="8.800" strokeDasharray="14.800 3.630" /></>,
  people: <><circle cx="12" cy="7.300" r="3" /><path d="M6.500 19c0-3.300 2.300-5.300 5.500-5.300s5.500 2 5.500 5.300Z" /><circle cx="4.900" cy="10.300" r="1.900" /><circle cx="19.100" cy="10.300" r="1.900" /><path d="M1.500 17c0-2 1-3 2.600-3M22.500 17c0-2-1-3-2.600-3" /></>,
  chats: <g fill="currentColor" stroke="none"><path d="M9 4c4.400 0 7.700 2.700 7.700 6.200S13.400 16.400 9 16.400c-.7 0-1.300-.1-2-.2L3.300 17.900l.7-3.100C2.300 13.700 1.300 12 1.300 10.200 1.300 6.700 4.600 4 9 4Z" /><path d="M18.300 8.300c2.600.8 4.400 2.800 4.400 5.300 0 1.700-.8 3.100-2.200 4.100l.6 2.700-3.300-1.500c-.5.1-1 .1-1.500.1-2.300 0-4.300-.9-5.500-2.300 4.700-.500 8-3.600 7.500-8.400Z" /></g>,
  restart: <path d="M5.200 9.200A7.500 7.500 0 1 1 4.500 12.500M5 4.500v4.700h4.700" />,
  sliders: <><path d="M4 7.500h8.500M17.500 7.500H20M4 16.500h2.500M11.500 16.500H20" /><circle cx="15" cy="7.500" r="2.300" /><circle cx="9" cy="16.500" r="2.300" /></>,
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
export function StatusIcons({ wifi, signal }: { wifi: boolean; signal: boolean }) {
  return (
    <span className="flex items-center gap-[6px]">
      <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor" opacity={signal ? 1 : 0.35}><rect y="8" width="3.200" height="4" rx="1" /><rect x="5.200" y="5.500" width="3.200" height="6.500" rx="1" /><rect x="10.400" y="2.800" width="3.200" height="9.200" rx="1" /><rect x="15.600" width="3.200" height="12" rx="1" /></svg>
      {wifi && <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="2.100"><path d="M1 4.300a10.700 10.700 0 0 1 15 0M3.700 7.100a6.900 6.900 0 0 1 9.600 0" /><path d="M8.500 12 6 9.400a3.600 3.600 0 0 1 5 0Z" fill="currentColor" stroke="none" /></svg>}
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="17" height="9" rx="2.500" fill="currentColor" /><path d="M25 4.500v4c.9-.3 1.500-1.100 1.500-2s-.6-1.700-1.500-2Z" fill="currentColor" opacity=".45" /></svg>
    </span>
  );
}
/** WhatsApp gives contacts without a photo a soft tint. Ours are our own colours. */
const TINTS = [["#1f3a33", "#7ccdb0"], ["#3b2f45", "#c6a6df"], ["#40332a", "#dfb48f"], ["#25374a", "#92bbe3"], ["#432c33", "#e2a0ae"]];
export const tintFor = (name: string) => TINTS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];
