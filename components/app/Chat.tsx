"use client";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { FAMILY, SIZE, TIMES, fileName } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { Avatar, IconBtn, Page, Scroll, Tap } from "./ui";

/* ---------- Bubbles ---------- */
function Tail({ out }: { out?: boolean }) {
  return (
    <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true" className={`absolute top-0 ${out ? "-right-[7px] text-out" : "-left-[7px] -scale-x-100 text-in"}`}>
      <path d="M0 0h6.2c1.5 0 2.2 1.7 1.2 2.8L0 11Z" fill="currentColor" />
    </svg>
  );
}
export function Bubble({ out, from, time, tail = true, children, className = "" }: { out?: boolean; from?: string; time: string; tail?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`relative max-w-[86%] rounded-lg shadow-[0_1px_0.5px_rgb(11_20_26/0.13)] ${out ? "self-end bg-out" : "self-start bg-in"} ${tail ? (out ? "rounded-tr-none" : "rounded-tl-none") : ""} ${className}`}>
      {tail && <Tail out={out} />}
      {from && <p className="t-meta med px-2 pt-1 text-text-2">{from}</p>}
      {children}
      <p className={`t-time flex items-center justify-end gap-1 px-2 pb-1 ${out ? "text-meta-out" : "text-text-2"}`}>
        {time}{out && <Icon name="done_all" size={16} />}
      </p>
    </div>
  );
}
const Text = ({ children }: { children: ReactNode }) => <p className="t-body px-2 pt-1">{children}</p>;

/* ---------- A drawn wedding card, so photo and video bubbles have something real in them ---------- */
export function WeddingCard({ className = "" }: { className?: string }) {
  const n = 11;
  return (
    <svg viewBox="0 0 264 176" className={className} aria-hidden="true">
      <rect width="264" height="176" fill="#7c1f2b" />
      <rect x="12" y="12" width="240" height="152" rx="2" fill="#fbf3e2" />
      <rect x="17" y="17" width="230" height="142" fill="none" stroke="#c39a4a" />
      {Array.from({ length: n }, (_, i) => {
        const x = 24 + i * 21.6;
        return <g key={i}><path d={`M${x} 17v${i % 2 ? 12 : 20}`} stroke="#5c7a3a" /><circle cx={x} cy={i % 2 ? 31 : 39} r="4.5" fill={i % 2 ? "#e2952b" : "#cf6a1c"} /></g>;
      })}
      <text x="132" y="84" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" fill="#7c1f2b">Neha &amp; Karan</text>
      <path d="M96 97h72" stroke="#c39a4a" />
      <text x="132" y="118" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fill="#5a3a2a">Sunday, 17 January, 7 pm</text>
      <text x="132" y="136" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fill="#5a3a2a">Community Hall, Garden Road</text>
    </svg>
  );
}

/* ---------- File bubbles ---------- */
function FileToday({ name, meta, onClick, pdf }: { name: string; meta: string; onClick: () => void; pdf?: boolean }) {
  return (
    <Tap onClick={onClick} className="m-1 mb-0 flex w-[calc(100%-8px)] items-center gap-3 rounded-md bg-inset p-3 text-left">
      <Icon name={pdf ? "picture_as_pdf" : "android"} size={28} className="text-text-2" />
      <span className="min-w-0 flex-1">
        <span className="t-body block break-words">{name}</span>
        <span className="t-meta block text-text-2">{meta}</span>
      </span>
    </Tap>
  );
}
function FileChecked({ onClick }: { onClick: () => void }) {
  const { t, sc } = useEnv();
  const app = sc.file === "apk";
  return (
    <Tap onClick={onClick} className="block w-full rounded-lg p-2 pb-0 text-left">
      <span className="t-meta med flex items-start gap-2 rounded-lg bg-caution-bg px-3 py-2 text-caution">
        <Icon name={app ? "android" : "folder_zip"} size={18} />
        <span>{app ? t.chipApp : t.chipArchive}</span>
      </span>
      <span className="block px-1 pt-3">
        <span className="t-body med block break-words">{fileName(sc.file)}</span>
        <span className="t-body mt-1 block">{app ? t.canTakeOver : t.archiveCan}</span>
        <span className="t-body med mt-2 block text-brand">{t.tapToCheck}</span>
      </span>
    </Tap>
  );
}

/* ---------- Chat screen ---------- */
export function ChatScreen() {
  const { t, f, sc, step, go, toast } = useEnv();
  const today = step.startsWith("a");
  const group = !today && sc.chat === "family";
  const after = step === "b7" || step === "b6";
  const from = group ? t.rohan : undefined;
  const na = () => toast(t.notInDemo);
  const plain = () => toast(t.opensAsUsual);
  const at = TIMES.arrives;

  return (
    <Page className="bg-chat">
      <header className="absolute inset-x-0 top-0 z-[1] flex min-h-[calc(var(--sb)+60px)] items-center gap-2 bg-bg pt-[var(--sb)] pr-1 pl-1">
        <IconBtn icon="arrow_back" label={t.back} onClick={na} className="-mr-3" />
        <Avatar group={group} />
        <h1 className="ml-1 min-w-0 flex-1">
          <span className="t-head block truncate">{group ? FAMILY : t.rohanSon}</span>
          {group && <span className="t-meta block truncate text-text-2">{t.familyMembers}</span>}
        </h1>
        <div className="flex">
          {!group && <IconBtn icon="videocam" label={t.videoCall} onClick={na} className="-mr-2" />}
          <IconBtn icon="call" size={22} label={t.voiceCall} onClick={na} className="-mr-2" />
          <IconBtn icon="more_vert" label={t.more} onClick={na} />
        </div>
      </header>

      <Scroll className="mt-[60px]">
        <div className="flex min-h-full flex-col justify-end px-4 pt-4 pb-2">
          <p className="t-time mb-2 self-center rounded-lg bg-in px-3 py-1 text-text-2">{t.today}</p>
          <div className="flex flex-col gap-2">
            {group ? (
              <><Bubble time="6:41 pm" from={t.neha}><Text>{t.g1}</Text></Bubble><Bubble time="6:44 pm" out><Text>{t.g2}</Text></Bubble></>
            ) : (
              <><Bubble time="6:41 pm" out><Text>{t.m1}</Text></Bubble><Bubble time="6:44 pm"><Text>{t.m2}</Text></Bubble></>
            )}
            <div className="flex flex-col gap-1">
              <Bubble time={at} from={from}><Text>{group ? t.inviteGroup : t.invite}</Text></Bubble>
              {today ? (
                <Bubble time={at} tail={false} className="w-[86%]"><FileToday name="Wedding Invitation.apk" meta="12 MB · APK" onClick={() => go("a2")} /></Bubble>
              ) : after ? (
                <Bubble time={at} tail={false} className="w-[86%]">
                  <p className="t-body flex gap-2 px-3 pt-3 text-text-2"><Icon name="block" size={20} className="mt-[1px]" /><span>{t.deleted}</span></p>
                </Bubble>
              ) : sc.file === "safe" ? (
                <>
                  <Bubble time={at} tail={false} className="w-[86%]">
                    <Tap aria-label={t.photo} onClick={plain} className="m-1 mb-0 block w-[calc(100%-8px)] overflow-hidden rounded-md"><WeddingCard className="block w-full" /></Tap>
                  </Bubble>
                  <Bubble time={at} tail={false} className="w-[86%]"><FileToday pdf name={fileName("safe")} meta={`${SIZE.safe} · PDF`} onClick={plain} /></Bubble>
                  <Bubble time={at} tail={false} className="w-[86%]">
                    <Tap aria-label={t.video} onClick={plain} className="m-1 mb-0 block w-[calc(100%-8px)] overflow-hidden rounded-md">
                      <WeddingCard className="block w-full" />
                      <span className="absolute inset-0 grid place-items-center"><span className="grid size-12 place-items-center rounded-full bg-black/60 text-white"><Icon name="play_arrow" /></span></span>
                      <span className="t-time absolute bottom-2 left-2 rounded bg-black/60 px-1 text-white">0:24</span>
                    </Tap>
                  </Bubble>
                </>
              ) : (
                <Bubble time={at} tail={false} className="w-[86%]"><FileChecked onClick={() => go(sc.net === "offline" ? "b-offline" : "b2")} /></Bubble>
              )}
            </div>
            {after && group && <Bubble time="8:06 pm" out><Text>{f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")}</Text></Bubble>}
            {sc.asked === "yes" && !after && !today && <Bubble time="8:06 pm" out><Text>{t.askedForPhoto}</Text></Bubble>}
          </div>
        </div>
      </Scroll>

      <div className="flex shrink-0 items-end gap-1 px-2 pt-1 pb-2">
        <div className="flex min-h-12 min-w-0 flex-1 items-center rounded-[24px] bg-in">
          <IconBtn icon="mood" label={t.emoji} onClick={na} className="text-text-2" />
          <button type="button" onClick={na} className="t-body min-h-12 min-w-0 flex-1 truncate text-left text-text-2">{t.message}</button>
          <IconBtn icon="attach_file" label={t.attach} onClick={na} className="-mr-2 text-text-2" />
          <IconBtn icon="photo_camera" label={t.camera} onClick={na} className="text-text-2" />
        </div>
        <IconBtn icon="mic" label={t.record} onClick={na} className="bg-brand text-on-brand" />
      </div>
    </Page>
  );
}
