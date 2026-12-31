"use client";
import { useState } from "react";
import { ARRIVES, CHAT_COUNT, FAMILY, ROHAN_CHATS } from "@/data/cast";
import { MONEY } from "@/data/recovery";
import { useEnv } from "@/lib/proto";
import { Glyph, Ticks, type GlyphName } from "./ios";
import { useRecovery } from "./Recovery";
import { Actions, Avatar, Btn, Facts, Group, Page, RoundBtn, Screen, Scroll, StepList, Tap, TopBar, useContain } from "./ui";

const GROUPS = new Set([FAMILY, "Hostel Block C", "Design team", "Football Sunday", "College batch", "Lunch group", "Trek plan", "Flatmates"]);

export function ChatListScreen() {
  const { t, step, go, toast } = useEnv();
  const paused = step === "d0a"; // waits here for a tap
  const tabs: [GlyphName, string][] = [["updates", t.updates], ["phone", t.calls], ["people", t.communities], ["chats", t.chats], ["person", t.you]];
  const na = () => toast(t.notInDemo);
  const ref = useContain<HTMLDivElement>();
  return (
    <div className="relative h-full bg-bg">
      <div ref={ref} className="under noscroll absolute inset-0 overflow-y-auto pt-[calc(var(--sb)-5px)] pb-[calc(var(--nb)+72px)]">
        <header className="flex items-center gap-3 px-5">
          <RoundBtn icon="dots" label={t.more} onClick={na} />
          <span className="flex-1" />
          <RoundBtn icon="cameraFill" label={t.camera} onClick={na} />
          <RoundBtn icon="plus" label={t.newChat} onClick={na} className="bg-brand text-on-brand" />
        </header>
        <h1 className="t-large px-5 pt-3">{t.chats}</h1>
        <div className="px-5 pt-2">
          <button type="button" onClick={na} className="t-body flex min-h-11 w-full items-center gap-2 rounded-full bg-bg-2 px-4 text-left text-text-2"><Glyph name="search" size={19} />{t.search}</button>
        </div>
        {paused && (
          <div role="status" className="mx-5 mt-3 flex items-center gap-3 rounded-[26px] bg-caution-bg py-1 pr-1 pl-4 text-caution">
            <Glyph name="pause" size={20} /><p className="t-body med min-w-0 flex-1 py-2">{t.pausedBanner}</p>
            <Tap onClick={() => go("d1")} className="t-btn min-h-11 shrink-0 rounded-full px-3 text-text">{t.seeWhy}</Tap>
          </div>
        )}
        <ul className="pt-2">
          {ROHAN_CHATS.slice(0, 12).map((c) => (
            <li key={c}>
              <Tap onClick={na} className="flex w-full items-center gap-3 pl-5 text-left">
                <Avatar size={56} group={GROUPS.has(c)} name={c} />
                <span className="min-w-0 flex-1 border-b border-[#1f1f21] py-[14px] pr-5">
                  <span className="flex items-baseline gap-2"><span className="t-body med min-w-0 flex-1 truncate">{c}</span><span className="t-sub text-text-2">{ARRIVES}</span></span>
                  <span className="t-sub mt-px flex items-center gap-1 text-text-2"><Ticks /><span className="truncate">Wedding Invitation.apk</span></span>
                </span>
              </Tap>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="veil veil-bar" />
      <nav aria-label={t.chats} className="capsule tabbar absolute inset-x-[18px] bottom-[18px] z-[2] grid h-[60px] grid-cols-5 rounded-full p-1">
        {tabs.map(([icon, label]) => {
          const on = icon === "chats";
          return <Tap key={icon} onClick={na} aria-current={on ? "page" : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-px rounded-full ${on ? "bg-white/12" : ""}`}><Glyph name={icon} size={25} /><span className="max-w-full text-[10px] leading-[14px] font-medium whitespace-nowrap">{label}</span></Tap>;
        })}
      </nav>
    </div>
  );
}

/** An ordinary text message, because it has to reach Rohan outside the hacked account. No link: he opens WhatsApp himself. */
export function SmsThread() {
  const { t, go, toast } = useEnv();
  return (
    <Page>
      <TopBar title={t.smsFromPapa} onBack={() => go("d0a")} />
      <Scroll className="px-5">
        <div className="flex min-h-full flex-col justify-end pb-4">
          <p className="t-meta mb-3 self-center text-text-2">{t.today}, 8:06 pm</p>
          <p className="t-body mr-12 rounded-[20px] bg-sms px-4 py-3">{t.dSms}</p>
        </div>
      </Scroll>
      <div className="shrink-0 px-4 pb-1">
        <button type="button" onClick={() => toast(t.notInDemo)} className="capsule t-body min-h-11 w-full rounded-[22px] px-4 text-left text-text-2">{t.dSmsReply}</button>
      </div>
    </Page>
  );
}

/** What was sent, so he can tell whether it was him */
function useSent(): [string, string][] {
  const { t, f } = useEnv();
  return [[t.factName, "Wedding Invitation.apk"], [t.sentTo, t.sentToV], [t.factWhen, f("factWhenV", ARRIVES.replace(" ", "\u00a0"))]];
}
export function WasThisYou() {
  const { t, go } = useEnv();
  return (
    <Screen onBack={() => go("d0a")} mark="pause" line={t.pausedBanner} heading={t.d1Title} body={<p>{t.d1Body}</p>}
      main={<Btn onClick={() => go("d-money")}>{t.d1No}</Btn>} second={<Btn kind="text" onClick={() => go("d-yes")}>{t.d1Yes}</Btn>}>
      <Group><Facts className="px-4 py-1" rows={useSent()} /></Group>
    </Screen>
  );
}
export function YesISent() {
  const { t, go } = useEnv();
  return (
    <Screen onBack={() => go("d1")} heading={t.dyTitle} body={<p>{t.dyBody}</p>} main={<Btn onClick={() => go("d-chats")}>{t.ok}</Btn>}>
      <Group><Facts className="px-4 py-1" rows={useSent()} /></Group>
    </Screen>
  );
}

export function MoneyScreen() {
  const { t, go, title } = useRecovery();
  return (
    <Screen onBack={() => go("d1")} line={t.pausedBanner} heading={t.d4Title} body={<><p>{t.d4Body}</p><p>{t.d4Then}</p></>} main={<Btn onClick={() => go("d-internet")}>{t.d4Btn}</Btn>}>
      <StepList title={t.partMoney} steps={MONEY.map(title)} now={-1} />
    </Screen>
  );
}

export function ChooseScreen() {
  const { t, f, go, toast } = useEnv();
  const [off, setOff] = useState<Set<string>>(new Set());
  const n = CHAT_COUNT - off.size;
  const flip = (c: string) => setOff((s) => { const x = new Set(s); if (!x.delete(c)) x.add(c); return x; });
  return (
    <Page>
      <TopBar title={f("d3Selected", n)} onBack={() => go("d-tell")} />
      <Scroll>
        <ul>
          {ROHAN_CHATS.map((c) => {
            const on = !off.has(c);
            return (
              <li key={c}>
                <button type="button" role="checkbox" aria-checked={on} onClick={() => flip(c)} className="press flex w-full items-center gap-3 pl-5 text-left">
                  <Avatar group={GROUPS.has(c)} name={c} /><span className="flex min-w-0 flex-1 items-center gap-3 border-b border-[#1f1f21] py-4 pr-5"><span className="t-body min-w-0 flex-1 truncate">{c}</span>
                  <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] ${on ? "border-brand bg-brand text-on-brand" : "border-text-2"}`}>{on && <Glyph name="check" size={15} />}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      </Scroll>
      <Actions><Btn disabled={!n} className={n ? "" : "opacity-40"} onClick={() => { go("d-done"); toast(f("d3Sent", n)); }}>{f("d3SendN", n)}</Btn></Actions>
    </Page>
  );
}
