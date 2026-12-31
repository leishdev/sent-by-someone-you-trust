"use client";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { ARRIVES, FAMILY } from "@/data/cast";
import { SENT, treat } from "@/data/files";
import { useEnv } from "@/lib/proto";
import { DocIcon, Glyph, Ticks, type GlyphName } from "./ios";
import { Avatar, Tap, useContain } from "./ui";

/* ---------- Bubbles. The tail sits at the bottom of the last bubble in a run. ---------- */
const Tail = ({ out }: { out?: boolean }) => (
  <svg width="13" height="18" viewBox="0 0 13 18" aria-hidden="true" className={`absolute bottom-0 ${out ? "-right-[6px] text-out" : "-left-[6px] -scale-x-100 text-in"}`}>
    <path d="M7 0v6c0 5 2 9 6 11.300C8.500 18.600 3 17.500 0 14V0Z" fill="currentColor" />
  </svg>
);
const Time = ({ out, read, time }: { out?: boolean; read?: boolean; time: string }) => (
  <span className={`t-time flex items-center gap-[3px] whitespace-nowrap ${out ? "text-meta-out" : "text-text-2"}`}>{time}{out && <Ticks read={read} />}</span>
);
interface BubbleProps { out?: boolean; read?: boolean; from?: string; time: string; tail?: boolean; children: ReactNode; className?: string }
export function Bubble({ out, read, from, time, tail = true, children, className = "" }: BubbleProps) {
  return (
    <div className={`relative max-w-[82%] rounded-[17px] ${out ? "self-end bg-out" : "self-start bg-in"} ${className}`}>
      {tail && <Tail out={out} />}
      <div className="relative">
        {from && <p className="t-meta med px-3 pt-[6px] text-[#7fb8e6]">{from}</p>}
        {children}
        <span className="absolute right-[11px] bottom-[6px]"><Time {...{ out, read, time }} /></span>
      </div>
    </div>
  );
}
/** Text bubble: an invisible copy of the time holds its place, so the real one tucks into the last line. */
function Msg({ children, fresh, ...p }: BubbleProps & { fresh?: boolean }) {
  return (
    <Bubble {...p} className={fresh ? "bubble-in" : ""}>
      <p className={`t-body px-3 pb-[6px] ${p.from ? "pt-0" : "pt-[6px]"}`}>{children}<span aria-hidden="true" className="invisible ml-2 inline-block h-0 align-bottom"><Time out={p.out} time={p.time} /></span></p>
    </Bubble>
  );
}

/* ---------- A drawn card and a video frame, so photo and video bubbles have something real in them ---------- */
const Picture = ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} width={264} height={176} alt={alt} className="block h-auto w-full" />
);

/* ---------- File bubbles ---------- */
function FileRow({ name, meta, kind, time }: { name: string; meta: string; kind: string; time?: string }) {
  return (
    <span className="flex items-center gap-3 px-3 py-[10px] text-left">
      <DocIcon tone={kind === "PDF" ? "#d50033" : "#6b7175"}>{kind}</DocIcon>
      <span className="min-w-0 flex-1">
        <span className="block text-[calc(16px*var(--ts))] leading-[calc(20px*var(--ts))] font-medium break-words">{name}</span>
        <span className="mt-[2px] flex items-end justify-between gap-2"><span className="t-meta text-[#b4b8ba]">{meta}</span>{time && <Time time={time} />}</span>
      </span>
    </span>
  );
}
function FileToday({ name, meta, kind, onClick }: { name: string; meta: string; kind: string; onClick: () => void }) {
  const { t, step } = useEnv();
  return (
    <div className="p-1 pb-[calc(8px+14px*var(--ts))]">
      <Tap onClick={onClick} className="block w-full rounded-[13px] bg-inset"><FileRow {...{ name, meta, kind }} /></Tap>
      {step === "a2" && <p className="t-meta px-2 pt-[6px]">{t.openedOutside}</p>}
    </div>
  );
}
/** The concept, in three parts for every kind of file: the type first, WhatsApp's own file row, then what to do. */
function FileChecked({ time, onClick, onHelp }: { time: string; onClick: () => void; onHelp: () => void }) {
  const { t, sc, step } = useEnv();
  const file = SENT[sc.file], how = treat(sc.file), calm = file.group === "pdfcode";
  const opened = step === "b-handoff"; // the person chose to open it
  const action = opened ? (calm ? "" : t.alreadyOpened) : sc.check === "off" ? "" : calm ? t.tapToCheckShort : t.tapToCheck;
  return (
    <Tap onClick={opened && !calm ? onHelp : onClick} className="block w-full rounded-[17px] text-left">
      <span className="block p-1">
        <span className="block overflow-hidden rounded-[13px] bg-inset">
          <span className="t-sub block bg-caution-bg px-3 py-2 font-semibold text-caution">{t[how.label!]}</span>
          <FileRow name={file.name} meta={opened ? t.openedOutside : file.size} kind={file.badge} time={time} />
        </span>
      </span>
      {action && <span className={`t-body med -mt-1 flex min-h-12 items-center justify-center px-4 py-3 text-center text-balance ${opened ? "text-danger" : "text-brand"}`}>{action}</span>}
    </Tap>
  );
}

/** A chat opens at its newest message. If that leaves an older one half under the top bar, the older ones move up out of sight.
 *  The first scroll puts them back, and nothing below moves, because the list is anchored at the bottom. */
function fitOpening(list: HTMLElement) {
  const inner = list.firstElementChild as HTMLElement;
  const items = Array.from(inner.children).flatMap((e) => (e.hasAttribute("data-run") ? Array.from(e.children) : [e])) as HTMLElement[];
  items.forEach((e) => { e.style.marginTop = ""; });
  if (inner.offsetHeight <= list.clientHeight) { list.scrollTop = 0; return; }
  const edge = parseFloat(getComputedStyle(inner).paddingTop);
  const i = items.findIndex((e) => e.offsetTop >= edge);
  const over = i > 0 ? items[i - 1].offsetTop + items[i - 1].offsetHeight : 0;
  if (over > 0) items[i].style.marginTop = `${over + 8}px`;
  list.scrollTop = 0; // Safari would keep its place from the top
}
/** The same fit, run from the first HTML, so a slow connection never shows a sliced message. It must not use anything from outside itself. */
const FIT_NOW = `(${fitOpening.toString()})(document.currentScript.previousElementSibling)`;
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
function useWholeOpening(ref: React.RefObject<HTMLDivElement | null>, deps: unknown[]) {
  useBefore(() => {
    const list = ref.current, inner = list?.firstElementChild as HTMLElement | null;
    if (!list || !inner) return;
    const items = [...inner.children].flatMap((e) => (e.hasAttribute("data-run") ? [...e.children] : [e])) as HTMLElement[];
    const clear = () => items.forEach((e) => { e.style.marginTop = ""; });
    // Ask the person, not the scroll position: Safari moves that by itself when text changes size
    let scrolled = false;
    const fit = () => { if (!scrolled) fitOpening(list); };
    fit();
    let frame = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); }); ro.observe(list); items.forEach((e) => ro.observe(e));
    const back = () => { if (!scrolled) { scrolled = true; clear(); } };
    const ways = ["wheel", "touchmove", "keydown"] as const;
    ways.forEach((w) => list.addEventListener(w, back, { passive: true }));
    return () => { cancelAnimationFrame(frame); ro.disconnect(); ways.forEach((w) => list.removeEventListener(w, back)); clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ---------- Chat screen ---------- */
function GlassBtn({ icon, label, size = 24, onClick, className = "" }: { icon: GlyphName; label: string; size?: number; onClick: () => void; className?: string }) {
  return <Tap aria-label={label} onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-full"><span className={`grid size-10 place-items-center rounded-full ${className || "capsule"}`}><Glyph name={icon} size={size} /></span></Tap>;
}
const Pill = ({ children }: { children: ReactNode }) => <p className="t-meta med min-w-24 self-center rounded-full bg-notice px-3 py-px text-center">{children}</p>;

export function ChatScreen() {
  const { t, f, sc, step, lang, size, go, toast } = useEnv();
  const today = step.startsWith("a");
  const group = !today && sc.chat === "family";
  const after = step === "b7" || step === "c-chat";
  const from = group ? t.rohan : undefined;
  const na = () => toast(t.notInDemo);
  const plain = () => toast(t.opensAsUsual);
  const at = ARRIVES;
  const wide = "w-[82%]";
  const list = useContain<HTMLDivElement>();
  const kind = sc.file;
  useWholeOpening(list, [step, sc, lang, size]);
  const unsure = kind === "exe" || kind === "vbs" ? t.reminderPc : treat(kind) === treat("zip") ? t.reminderArchive : t.reminder;
  const open = () => (sc.check === "off" ? go("b-handoff") : go(sc.net === "offline" ? "b-offline" : "b2"));
  const invite = group && SENT[kind].invite === "invite" ? t.inviteGroup : t[today ? "invite" : SENT[kind].invite];
  const card = "block w-full overflow-hidden rounded-[13px]";

  return (
    <div className="wallpaper relative h-full">
      {/* column-reverse opens the chat at its newest message */}
      <div ref={list} className="chat-scroll noscroll absolute inset-0 flex flex-col-reverse overflow-y-auto">
        <div className="flex min-h-full shrink-0 flex-col justify-end gap-[10px] px-[15px] pt-[calc(var(--sb)+56px)] pb-[calc(var(--nb)+58px)]">
          <p className="t-meta w-[84%] self-center rounded-[10px] bg-notice px-3 py-2 text-center text-[#d8bd82]"><Glyph name="lock" size={11} className="mr-1 inline-block align-[-1px]" />{t.encrypted} <span className="med text-[#ead29c]">{t.learnMore}</span></p>
          <Pill>{t.today}</Pill>
          <Msg time="4:18 pm" from={from}>{t.e1}</Msg>
          {!group && <><Msg time="4:22 pm" out read>{t.e2}</Msg><Msg time="4:23 pm">{t.e3}</Msg></>}
          {group ? (
            <><Msg time="6:41 pm" from={t.neha}>{t.g1}</Msg><Msg time="6:44 pm" out read>{t.g2}</Msg></>
          ) : (
            <><Msg time="6:41 pm" out read>{t.m1}</Msg><Msg time="6:44 pm">{t.m2}</Msg></>
          )}
          <div data-run className="flex flex-col gap-[3px]">
            <Msg time={at} from={from} tail={false}>{invite}</Msg>
            {today ? (
              <Bubble time={at} className={wide}><FileToday name="Wedding Invitation.apk" meta="12 MB · APK" kind="APK" onClick={() => go("a2")} /></Bubble>
            ) : after ? (
              <Msg time={at}><span className="text-text-2 italic"><Glyph name="blocked" size={16} className="mr-1.5 inline-block align-[-2px]" />{t.deleted}</span></Msg>
            ) : kind === "safe" ? (
              <>
                <Bubble time={at} tail={false} className={wide}><div className="p-1 pb-[calc(8px+14px*var(--ts))]"><Tap onClick={plain} className={card}><Picture src="/card.svg" alt={t.photo} /></Tap></div></Bubble>
                <Bubble time={at} tail={false} className={wide}><FileToday name={SENT.safe.name} meta={SENT.safe.size} kind="PDF" onClick={plain} /></Bubble>
                <Bubble time={at} className={wide}>
                  <div className="p-1 pb-[calc(8px+14px*var(--ts))]"><Tap onClick={plain} className={card}>
                    <Picture src="/video.svg" alt={t.video} />
                    <span className="absolute inset-0 grid place-items-center"><span className="grid size-12 place-items-center rounded-full bg-black/60 text-white"><Glyph name="play" /></span></span>
                    <span className="t-time absolute bottom-2 left-2 rounded bg-black/60 px-1 text-white">0:24</span>
                  </Tap></div>
                </Bubble>
              </>
            ) : (
              <div className={`relative self-start rounded-[17px] bg-in ${wide}`}><Tail /><div className="relative"><FileChecked time={at} onClick={treat(kind).sheet ? open : plain} onHelp={() => go("c-internet")} /></div></div>
            )}
          </div>
          {step === "b-handoff" && sc.asked !== "confirmed" && kind !== "pdfcode" && <p className="t-meta w-[84%] self-center rounded-[10px] bg-notice px-3 py-2 text-center text-balance text-[#d8bd82]">{unsure}</p>}
          {step === "b7" && group && <Msg time="8:06 pm" out fresh>{f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")}</Msg>}
          {sc.asked === "yes" && !after && !today && <Msg time="8:06 pm" out fresh>{t.askedForPhoto}</Msg>}
        </div>
      </div>
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FIT_NOW }} />

      <div aria-hidden="true" className="veil veil-top" />
      <header className="absolute inset-x-0 top-[calc(var(--sb)-5px)] z-[2] flex items-center px-[18px]">
        <Tap aria-label={t.back} onClick={na} className="capsule grid size-11 shrink-0 place-items-center rounded-full"><Glyph name="back" className="-ml-0.5" /></Tap>
        <span className="ml-2"><Avatar group={group} name={group ? FAMILY : t.rohan} /></span>
        <h1 className="mx-2 min-w-0 flex-1">
          <span className="t-head block truncate font-[570]! text-[calc(16px*var(--ts))]! leading-[calc(20px*var(--ts))]!">{group ? FAMILY : t.rohanSon}</span>
          <span className="t-meta block truncate leading-[calc(16px*var(--ts))]!">{group ? t.familyMembers : t.online}</span>
        </h1>
        <div className="capsule flex shrink-0 rounded-full px-1.5">
          <Tap aria-label={t.videoCall} onClick={na} className="grid size-11 place-items-center"><Glyph name="video" size={25} /></Tap>
          <Tap aria-label={t.voiceCall} onClick={na} className="grid size-11 place-items-center"><Glyph name="phone" size={21} /></Tap>
        </div>
      </header>

      <div className="absolute inset-x-0 bottom-[calc(var(--nb)+5px)] z-[2] flex items-center gap-1 px-3">
        <GlassBtn icon="plus" label={t.attach} onClick={na} />
        <div className="capsule mx-0.5 flex h-10 min-w-0 flex-1 items-center rounded-[20px]">
          <button type="button" onClick={na} aria-label={t.message} className="-my-0.5 h-11 min-w-0 flex-1" />
          <Tap aria-label={t.emoji} onClick={na} className="-my-0.5 grid size-11 shrink-0 place-items-center"><Glyph name="sticker" size={22} /></Tap>
        </div>
        <GlassBtn icon="camera" label={t.camera} size={23} onClick={na} />
        <GlassBtn icon="mic" label={t.record} size={21} onClick={na} className="bg-brand text-on-brand" />
      </div>
    </div>
  );
}
