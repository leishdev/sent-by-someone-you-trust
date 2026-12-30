"use client";
import type { ReactNode } from "react";
import { FAMILY, SIZE, TIMES, fileName } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { DocIcon, Glyph, Ticks, type GlyphName } from "./ios";
import { Avatar, Tap } from "./ui";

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

/* ---------- A drawn wedding card, so photo and video bubbles have something real in them ---------- */
const WeddingCard = ({ alt }: { alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/card.svg" width={264} height={176} alt={alt} className="block h-auto w-full" />
);

/* ---------- File bubbles ---------- */
function FileRow({ name, meta, kind }: { name: string; meta: string; kind: string }) {
  return (
    <span className="flex items-center gap-3 px-3 py-[10px] text-left">
      <DocIcon tone={kind === "PDF" ? "#d50033" : "#6b7175"}>{kind}</DocIcon>
      <span className="min-w-0 flex-1">
        <span className="block text-[calc(16px*var(--ts))] leading-[calc(20px*var(--ts))] font-medium break-words">{name}</span>
        <span className="t-meta mt-[2px] block text-[#b4b8ba]">{meta}</span>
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
/** The concept: WhatsApp's own file bubble, with the file type first and the check where a reply button would be. */
function FileChecked({ time, onClick }: { time: string; onClick: () => void }) {
  const { t, sc, step, go } = useEnv();
  const app = sc.file === "apk";
  const kind = sc.file.toUpperCase();
  const opened = step === "b-handoff"; // the person waited and chose to open it
  return (
    <Tap onClick={opened ? () => go("c1", { who: "papa" }) : onClick} className="block w-full rounded-[17px] text-left">
      <span className="block p-1 pb-0">
        <span className="block overflow-hidden rounded-[13px] bg-inset">
          <span className="t-meta med flex items-start gap-2 bg-caution-bg px-3 py-2 text-caution"><Glyph name={app ? "apps" : "archive"} size={16} className="mt-px" /><span>{app ? t.chipApp : t.chipArchive}</span></span>
          <FileRow name={fileName(sc.file)} meta={`${SIZE[sc.file]} · ${kind}`} kind={kind === "APK" ? "APP" : kind} />
        </span>
      </span>
      <span className="relative block px-3 pt-[6px] pb-[8px] text-[calc(15px*var(--ts))] leading-[calc(20px*var(--ts))]">{opened ? t.openedOutside : app ? t.canTakeOver : t.archiveCan}<span aria-hidden="true" className="invisible ml-2 inline-block h-0 align-bottom"><Time time={time} /></span><span className="absolute right-[11px] bottom-[7px]"><Time time={time} /></span></span>
      <span className="t-body med flex min-h-11 items-center justify-center border-t border-white/10 px-3 py-[10px] text-center text-brand">{opened ? t.alreadyOpened : t.tapToCheck}</span>
    </Tap>
  );
}

/* ---------- Chat screen ---------- */
function GlassBtn({ icon, label, size = 24, onClick, className = "" }: { icon: GlyphName; label: string; size?: number; onClick: () => void; className?: string }) {
  return <Tap aria-label={label} onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-full"><span className={`grid size-10 place-items-center rounded-full ${className || "capsule"}`}><Glyph name={icon} size={size} /></span></Tap>;
}
const Pill = ({ children }: { children: ReactNode }) => <p className="t-meta med min-w-24 self-center rounded-full bg-notice px-3 py-px text-center">{children}</p>;

export function ChatScreen() {
  const { t, f, sc, step, go, toast } = useEnv();
  const today = step.startsWith("a");
  const group = !today && sc.chat === "family";
  const after = step === "b7" || step === "b6";
  const from = group ? t.rohan : undefined;
  const na = () => toast(t.notInDemo);
  const plain = () => toast(t.opensAsUsual);
  const at = TIMES.arrives;
  const wide = "w-[82%]";
  const card = "block w-full overflow-hidden rounded-[13px]";

  return (
    <div className="wallpaper relative h-full">
      {/* column-reverse opens the chat at its newest message */}
      <div className="noscroll absolute inset-0 flex flex-col-reverse overflow-y-auto overscroll-contain">
        <div className="flex min-h-full shrink-0 flex-col justify-end gap-[10px] px-[15px] pt-[calc(var(--sb)+56px)] pb-[calc(var(--nb)+58px)]">
          <p className="t-meta w-[84%] self-center rounded-[10px] bg-notice px-3 py-2 text-center text-[#d8bd82]"><Glyph name="lock" size={11} className="mr-1 inline-block align-[-1px]" />{t.encrypted} <span className="med text-[#ead29c]">{t.learnMore}</span></p>
          <Pill>{t.today}</Pill>
          {group ? (
            <><Msg time="6:41 pm" from={t.neha}>{t.g1}</Msg><Msg time="6:44 pm" out read>{t.g2}</Msg></>
          ) : (
            <><Msg time="6:41 pm" out read>{t.m1}</Msg><Msg time="6:44 pm">{t.m2}</Msg></>
          )}
          <div className="flex flex-col gap-[3px]">
            <Msg time={at} from={from} tail={false}>{group ? t.inviteGroup : t.invite}</Msg>
            {today ? (
              <Bubble time={at} className={wide}><FileToday name="Wedding Invitation.apk" meta="12 MB · APK" kind="APK" onClick={() => go("a2")} /></Bubble>
            ) : after ? (
              <Msg time={at}><span className="text-text-2 italic"><Glyph name="blocked" size={16} className="mr-1.5 inline-block align-[-2px]" />{t.deleted}</span></Msg>
            ) : sc.file === "safe" ? (
              <>
                <Bubble time={at} tail={false} className={wide}><div className="p-1 pb-[calc(8px+14px*var(--ts))]"><Tap onClick={plain} className={card}><WeddingCard alt={t.photo} /></Tap></div></Bubble>
                <Bubble time={at} tail={false} className={wide}><FileToday name={fileName("safe")} meta={`${SIZE.safe} · PDF`} kind="PDF" onClick={plain} /></Bubble>
                <Bubble time={at} className={wide}>
                  <div className="p-1 pb-[calc(8px+14px*var(--ts))]"><Tap onClick={plain} className={card}>
                    <WeddingCard alt={t.video} />
                    <span className="absolute inset-0 grid place-items-center"><span className="grid size-12 place-items-center rounded-full bg-black/60 text-white"><Glyph name="play" /></span></span>
                    <span className="t-time absolute bottom-2 left-2 rounded bg-black/60 px-1 text-white">0:24</span>
                  </Tap></div>
                </Bubble>
              </>
            ) : (
              <div className={`relative self-start rounded-[17px] bg-in ${wide}`}><Tail /><div className="relative"><FileChecked time={at} onClick={() => go(sc.net === "offline" ? "b-offline" : "b2")} /></div></div>
            )}
          </div>
          {step === "b-handoff" && <p className="t-meta w-[84%] self-center rounded-[10px] bg-notice px-3 py-2 text-center text-[#d8bd82]">{t.reminder}</p>}
          {after && group && <Msg time="8:06 pm" out fresh>{f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")}</Msg>}
          {sc.asked === "yes" && !after && !today && <Msg time="8:06 pm" out fresh>{t.askedForPhoto}</Msg>}
        </div>
      </div>

      <div aria-hidden="true" className="veil veil-top" />
      <header className="absolute inset-x-0 top-[calc(var(--sb)-5px)] z-[2] flex items-center px-[18px]">
        <Tap aria-label={t.back} onClick={na} className="capsule grid size-11 shrink-0 place-items-center rounded-full"><Glyph name="back" className="-ml-0.5" /></Tap>
        <span className="ml-2"><Avatar group={group} /></span>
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
