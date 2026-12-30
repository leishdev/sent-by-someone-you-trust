"use client";
import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { CHAT_COUNT, FAMILY, ROHAN_CHATS, TIMES } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { Glyph, Ticks, type GlyphName } from "./ios";
import { Actions, Alert, AlertBtn, Avatar, Btn, Group, InlineError, Page, Quote, RoundBtn, Scrim, Scroll, Step, Tap, TopBar } from "./ui";

const GROUPS = new Set([FAMILY, "Hostel Block C", "Design team", "Football Sunday", "College batch", "Lunch group", "Trek plan", "Flatmates"]);

export function ChatListScreen() {
  const { t, step, go, toast, still } = useEnv();
  const paused = step === "d0a";
  useEffect(() => {
    if (!paused || still) return;
    const id = setTimeout(() => go("d1"), 2600); // the interruption arrives on its own
    return () => clearTimeout(id);
  }, [paused, still, go]);
  const tabs: [GlyphName, string][] = [["updates", t.updates], ["phone", t.calls], ["people", t.communities], ["chats", t.chats], ["person", t.you]];
  const na = () => toast(t.notInDemo);
  return (
    <div className="relative h-full bg-bg">
      <div className="noscroll absolute inset-0 overflow-y-auto overscroll-contain pt-[calc(var(--sb)-5px)] pb-[calc(var(--nb)+72px)]">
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
                  <span className="flex items-baseline gap-2"><span className="t-body med min-w-0 flex-1 truncate">{c}</span><span className="t-sub text-text-2">{TIMES.sent}</span></span>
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

/** An ordinary text message, because it has to reach Rohan outside the hacked account. */
export function SmsThread() {
  const { t, go, toast } = useEnv();
  return (
    <Page>
      <TopBar title={t.smsFromPapa} onBack={() => go("d0a")} />
      <Scroll className="px-5">
        <div className="flex min-h-full flex-col justify-end pb-4">
          <p className="t-time mb-3 self-center text-text-2">{t.today}, 8:06 pm</p>
          <div className="mr-14 rounded-[20px] bg-[#262628] px-[14px] pt-[9px] pb-[9px]">
            <p className="t-body">{t.dSms}</p>
            <Tap onClick={() => go("d1")} className="t-body med min-h-11 text-left underline underline-offset-4">{t.dSmsLink}</Tap>
            <p className="t-body">{t.dSmsAlt}</p>
          </div>
        </div>
      </Scroll>
      <div className="shrink-0 px-4 pb-1">
        <button type="button" onClick={() => toast(t.notInDemo)} className="capsule t-body min-h-11 w-full rounded-[22px] px-4 text-left text-text-2">{t.dSmsReply}</button>
      </div>
    </Page>
  );
}

export function WasThisYou() {
  const { t, go } = useEnv();
  return (
    <Page>
      <Scroll className="px-6">
        <div className="flex min-h-full flex-col justify-center py-6">
          <Glyph name="pause" size={40} className="-ml-2 text-caution" />
          <h1 className="t-title mt-5">{t.d1Title}</h1>
          <p className="t-body mt-3">{t.d1Body}</p>
          <p className="t-body med mt-3">{t.d1Paused}</p>
        </div>
      </Scroll>
      <Actions>
        <Btn onClick={() => go("d2")}>{t.d1No}</Btn>
        <Btn kind="tonal" onClick={() => go("d-yes")}>{t.d1Yes}</Btn>
        <Btn kind="text" onClick={() => go("d2")}>{t.d1NotSure}</Btn>
      </Actions>
    </Page>
  );
}

const DN: Record<string, number> = { d2: 0, d2b: 1, "d-stuck": 1, d2c: 2 };
export function SecureScreen() {
  const { t, f, sc, step, go } = useEnv();
  const n = DN[step];
  const stuck = step === "d-stuck";
  const skipped = sc.devices === "normal";
  const st = (i: number) => (i < n ? "done" : i === n ? "now" : "todo") as "done" | "now" | "todo";
  const left = n > 1 && sc.uninstall === "fail";
  return (
    <Page>
      <TopBar title={t.d2Bar} onBack={() => go("d1")} />
      <Scroll className="px-5">
        <h2 className="t-title mt-2">{n === 0 ? t.d2Title : f("d2Progress", n - (left ? 1 : 0))}</h2>
        <Group as="ol" className="mt-4 mb-4">
          <Step n={1} fresh={n === 1} state={st(0)} title={n > 0 ? (skipped ? t.ds1Skip : t.ds1Done) : t.ds1}>
            <p className="t-body">{t.ds1Body}</p>
            <Btn onClick={() => go("d-devices")}>{t.ds1Btn}</Btn>
          </Step>
          <Step n={2} fresh={n === 2} state={left ? "left" : st(1)} title={left ? t.ds2Left : n > 1 ? t.ds2Done : t.ds2}>
            {stuck ? (
              <>
                <InlineError>{t.ds2Fail}</InlineError>
                <div className="flex flex-col gap-2">
                  <Btn icon="call" onClick={() => go("c1", { who: "rohan", entry: "stuck" })}>{t.ds2FailBtn}</Btn>
                  <Btn kind="text" onClick={() => go("d2c", { uninstall: "fail" })}>{t.ds2FailNext}</Btn>
                </div>
              </>
            ) : (
              <>
                {skipped && <p className="t-body">{t.ds1SkipWhy}</p>}
                <p className="t-body">{t.ds2Body}</p>
                <div className="flex flex-col gap-2">
                  <Btn onClick={() => go("d2c", { uninstall: "ok" })}>{t.ds2Btn}</Btn>
                  <Btn kind="text" onClick={() => go("d-stuck", { uninstall: "fail" })}>{t.ds2Stuck}</Btn>
                </div>
              </>
            )}
          </Step>
          <Step n={3} state={st(2)} title={t.ds3}>
            <p className="t-body">{t.ds3Body}</p>
            <Btn onClick={() => go("d-pin")}>{t.ds3Btn}</Btn>
          </Step>
        </Group>
      </Scroll>
    </Page>
  );
}

export function DevicesScreen() {
  const { t, sc, go, toast } = useEnv();
  const normal = sc.devices === "normal";
  const [ask, setAsk] = useState(false);
  const row = "flex w-full flex-wrap items-center gap-x-3 px-4 py-[13px] text-left";
  return (
    <div className="relative h-full">
      <div className="h-full" inert={ask}>
        <Page>
          <TopBar title={t.devTitle} onBack={() => go("d2")} />
          <Scroll className="px-5">
            <p className="t-body px-4 pt-3 pb-4 text-text-2">{normal ? t.devNormal : t.devAsk}</p>
            <Group>
              {!normal && (
                <Tap onClick={() => setAsk(true)} className={row}>
                  <Glyph name="desktop" size={26} /><span className="min-w-0 flex-[1_1_150px]"><span className="t-body med block">{t.devUnknown}</span><span className="t-sub block text-text-2">{t.devUnknownSub}</span></span>
                  <span className="t-body text-danger">{t.logOut}</span>
                </Tap>
              )}
              <div className={row}><Glyph name="laptop" size={26} /><span className="min-w-0 flex-1"><span className="t-body med block">{t.devMine}</span><span className="t-sub block text-text-2">{t.devMineSub}</span></span></div>
            </Group>
          </Scroll>
          {normal && <Actions><Btn onClick={() => go("d2b")}>{t.devNormalBtn}</Btn></Actions>}
        </Page>
      </div>
      <AnimatePresence>
        {ask && <Scrim key="s" onClick={() => setAsk(false)} />}
        {ask && (
          <Alert key="a" title={t.devLogoutAsk} onClose={() => setAsk(false)} actions={<><AlertBtn onClick={() => setAsk(false)}>{t.cancel}</AlertBtn><AlertBtn danger onClick={() => { go("d2b"); toast(t.ds1Done); }}>{t.logOut}</AlertBtn></>}>
            <p className="t-body">{t.devLogoutBody}</p>
          </Alert>
        )}
      </AnimatePresence>
    </div>
  );
}

const KEY = "min-h-[47px] rounded-[9px] bg-[#434346] text-[25px] leading-[30px]";
export function PinScreen() {
  const { t, f, go, toast, still } = useEnv();
  const [n, setN] = useState(still ? 3 : 0);
  useEffect(() => {
    if (n < 6 || still) return;
    const id = setTimeout(() => { go("d3"); toast(t.ds3Done); }, 350);
    return () => clearTimeout(id);
  }, [n, still, go, toast, t]);
  const add = () => setN((x) => Math.min(6, x + 1));
  const del = () => setN((x) => Math.max(0, x - 1));
  // Only the count is kept, never the digits.
  return (
    <Page>
      <div className="flex h-full flex-col" onKeyDown={(e) => { if (/^\d$/.test(e.key)) add(); if (e.key === "Backspace") del(); }}>
        <TopBar title={t.d2Bar} onBack={() => go("d2c")} />
        <Scroll className="px-6 text-center">
          <h2 className="t-title mt-6">{t.pinTitle}</h2>
          <p className="t-body mt-2">{t.pinBody}</p>
          <div className="mt-8 flex justify-center gap-[18px]" role="status" aria-label={f("pinDigits", n)}>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`size-[15px] rounded-full border-[1.5px] ${i < n ? "border-text bg-text" : "border-text-2"}`} />)}
          </div>
        </Scroll>
        <div className="-mb-[var(--nb)] grid shrink-0 grid-cols-3 gap-[6px] rounded-t-[27px] bg-bg-2 px-[7px] pt-3 pb-[calc(var(--nb)+36px)]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <Tap key={d} onClick={add} className={KEY}>{d}</Tap>)}
          <span />
          <Tap onClick={add} className={KEY}>0</Tap>
          <Tap onClick={del} aria-label={t.pinDelete} className="grid place-items-center"><Glyph name="backspace" size={26} /></Tap>
        </div>
      </div>
    </Page>
  );
}

export function TellScreen() {
  const { t, f, go, toast } = useEnv();
  return (
    <Page>
      <TopBar title={t.d3Bar} onBack={() => go("d2c")} />
      <Scroll className="px-5">
        <h2 className="t-title mt-2">{t.d3Title}</h2>
        <p className="t-body mt-2">{t.d3Body}</p>
        <Quote className="mt-5 ml-14 self-end">{t.d3Msg}</Quote>
      </Scroll>
      <Actions>
        <Btn onClick={() => { go("d4"); toast(f("d3Sent", CHAT_COUNT)); }}>{t.d3Send}</Btn>
        <Btn kind="tonal" onClick={() => go("d-choose")}>{t.d3Choose}</Btn>
      </Actions>
    </Page>
  );
}

export function ChooseScreen() {
  const { t, f, go, toast } = useEnv();
  const [off, setOff] = useState<Set<string>>(new Set());
  const n = CHAT_COUNT - off.size;
  const flip = (c: string) => setOff((s) => { const x = new Set(s); if (!x.delete(c)) x.add(c); return x; });
  return (
    <Page>
      <TopBar title={f("d3Selected", n)} onBack={() => go("d3")} />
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
      <Actions><Btn disabled={!n} className={n ? "" : "opacity-40"} onClick={() => { go("d4"); toast(f("d3Sent", n)); }}>{f("d3SendN", n)}</Btn></Actions>
    </Page>
  );
}

export function MoneyScreen() {
  const { t, go } = useEnv();
  return (
    <Page>
      <TopBar title={t.d4Bar} onBack={() => go("d3")} />
      <Scroll className="px-6">
        <div className="flex min-h-full flex-col justify-center py-6">
          <Glyph name="lock" size={38} className="-ml-1 text-text-2" />
          <p className="t-title mt-6">{t.d4Body.split(/(?<=[.।])\s/)[0]}</p>
          <p className="t-body mt-3">{t.d4Body.split(/(?<=[.।])\s/).slice(1).join(" ")}</p>
          <p className="t-body mt-3">{t.d4Filled}</p>
        </div>
      </Scroll>
      <Actions>
        <Btn onClick={() => go("c1", { who: "rohan", entry: "d4" })}>{t.d4Btn}</Btn>
        <Btn kind="text" onClick={() => go("d5")}>{t.d4Skip}</Btn>
      </Actions>
    </Page>
  );
}

export function SecureDone() {
  const { t, sc, go } = useEnv();
  const stuck = sc.uninstall === "fail";
  const rows: [string, boolean][] = [[sc.devices === "normal" ? t.d5S1Alt : t.d5S1, true], [stuck ? t.ds2Left : t.ds2Done, !stuck], [t.ds3Done, true], [t.d5S4, true], [t.d5S5, true]];
  return (
    <Page>
      <Scroll className="px-5">
        <div className="flex min-h-full flex-col justify-center py-6">
          {!stuck && <span className="mb-5 grid size-14 place-items-center rounded-full bg-brand text-on-brand"><Glyph name="check" size={32} className="draw" /></span>}
          <h1 className="t-title">{stuck ? t.d5StuckTitle : t.d5Title}</h1>
          <p className="t-body mt-2">{stuck ? t.d5StuckBody : t.d5Body}</p>
          <Group as="ul" className="mt-5">{rows.map(([x, ok], i) => <Step key={x} n={i + 1} state={ok ? "done" : "left"} title={x} />)}</Group>
        </div>
      </Scroll>
      <Actions><Btn onClick={() => go(stuck ? "d0a" : "d-chats")}>{t.c3Finish}</Btn></Actions>
    </Page>
  );
}

export function YesISent() {
  const { t, go } = useEnv();
  return (
    <Page>
      <Scroll className="px-6">
        <div className="flex min-h-full flex-col justify-center py-6">
          <h1 className="t-title">{t.dyTitle}</h1>
          <p className="t-body mt-3">{t.dyBody}</p>
        </div>
      </Scroll>
      <Actions><Btn onClick={() => go("d-chats")}>{t.ok}</Btn></Actions>
    </Page>
  );
}
