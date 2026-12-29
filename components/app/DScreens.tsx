"use client";
import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { CHAT_COUNT, FAMILY, ROHAN_CHATS, TIMES } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { Actions, Alert, AlertBtn, Avatar, Btn, IconBtn, InlineError, Page, Quote, Scrim, Scroll, Step, Tap, TopBar } from "./ui";

const GROUPS = new Set([FAMILY, "Hostel Block C", "Design team", "Football Sunday", "College batch", "Lunch group", "Trek plan", "Flatmates"]);

export function ChatListScreen() {
  const { t, step, go, toast, still } = useEnv();
  const paused = step === "d0a";
  useEffect(() => {
    if (!paused || still) return;
    const id = setTimeout(() => go("d1"), 2600); // the interruption arrives on its own
    return () => clearTimeout(id);
  }, [paused, still, go]);
  return (
    <Page>
      <header className="flex min-h-14 shrink-0 items-center pr-1 pl-4">
        <h1 className="t-title flex-1">{t.chats}</h1>
        <IconBtn icon="photo_camera" label={t.camera} onClick={() => toast(t.notInDemo)} />
        <IconBtn icon="more_vert" label={t.more} onClick={() => toast(t.notInDemo)} />
      </header>
      {paused && (
        <div role="status" className="mx-4 my-2 flex shrink-0 flex-wrap items-center gap-x-3 rounded-2xl bg-bg-2 py-2 pr-2 pl-4">
          <Icon name="pause" /><p className="t-body med flex-[1_1_calc(130px*var(--ts))]">{t.pausedBanner}</p>
          <Tap onClick={() => go("d1")} className="t-btn min-h-12 rounded-[24px] px-3 text-brand">{t.seeWhy}</Tap>
        </div>
      )}
      <Scroll>
        <ul>
          {ROHAN_CHATS.slice(0, 12).map((c) => (
            <li key={c}>
              <button type="button" onClick={() => toast(t.notInDemo)} className="flex min-h-[72px] w-full items-center gap-4 px-4 py-2 text-left">
                <Avatar size={48} group={GROUPS.has(c)} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2"><span className="t-body med min-w-0 flex-1 truncate">{c}</span><span className="t-time text-text-2">{TIMES.sent}</span></span>
                  <span className="t-meta flex items-center gap-1 text-text-2"><Icon name="done_all" size={16} /><span className="truncate">Wedding Invitation.apk</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Scroll>
    </Page>
  );
}

export function SmsThread() {
  const { t, go, toast } = useEnv();
  return (
    <Page>
      <TopBar title={t.smsFromPapa} onBack={() => go("d0a")} />
      <Scroll className="px-4">
        <div className="flex min-h-full flex-col justify-end pb-4">
          <p className="t-time mb-3 self-center text-text-2">{t.today}, 8:06 pm</p>
          <div className="mr-10 rounded-[20px] rounded-bl bg-bg-2 px-4 pt-3 pb-1">
            <p className="t-body">{t.dSms}</p>
            <Tap onClick={() => go("d1")} className="t-body med min-h-12 text-left text-brand underline underline-offset-4">{t.dSmsLink}</Tap>
            <p className="t-body pb-2">{t.dSmsAlt}</p>
          </div>
        </div>
      </Scroll>
      <div className="shrink-0 px-4 pb-3">
        <button type="button" onClick={() => toast(t.notInDemo)} className="t-body min-h-12 w-full rounded-[24px] bg-bg-2 px-5 text-left text-text-2">{t.dSmsReply}</button>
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
          <span className="grid size-14 place-items-center rounded-full bg-bg-2"><Icon name="pause" size={28} /></span>
          <h1 className="t-title mt-6">{t.d1Title}</h1>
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
      <Scroll className="px-4">
        <h2 className="t-title mt-2">{n === 0 ? t.d2Title : f("d2Progress", n - (left ? 1 : 0))}</h2>
        <ol className="-mx-4 mt-3 pb-4 [&>[aria-current]]:mx-4">
          <Step n={1} state={st(0)} title={n > 0 ? (skipped ? t.ds1Skip : t.ds1Done) : t.ds1}>
            <p className="t-body">{t.ds1Body}</p>
            <Btn onClick={() => go("d-devices")}>{t.ds1Btn}</Btn>
          </Step>
          <Step n={2} state={left ? "left" : st(1)} title={left ? t.ds2Left : n > 1 ? t.ds2Done : t.ds2}>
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
                <Btn onClick={() => go("d-app")}>{t.ds2Btn}</Btn>
              </>
            )}
          </Step>
          <Step n={3} state={st(2)} title={t.ds3}>
            <p className="t-body">{t.ds3Body}</p>
            <Btn onClick={() => go("d-pin")}>{t.ds3Btn}</Btn>
          </Step>
        </ol>
      </Scroll>
    </Page>
  );
}

export function DevicesScreen() {
  const { t, sc, go, toast } = useEnv();
  const normal = sc.devices === "normal";
  const [ask, setAsk] = useState(false);
  const row = "flex min-h-[72px] w-full items-center gap-4 px-4 py-3 text-left";
  return (
    <div className="relative h-full">
      <div className="h-full" inert={ask}>
        <Page>
          <TopBar title={t.devTitle} onBack={() => go("d2")} />
          <Scroll>
            <p className="t-body px-4 pt-2 pb-4">{normal ? t.devNormal : t.devAsk}</p>
            {!normal && (
              <Tap onClick={() => setAsk(true)} className={row}>
                <Icon name="desktop_windows" /><span className="min-w-0 flex-1"><span className="t-body med block">{t.devUnknown}</span><span className="t-body block">{t.devUnknownSub}</span></span>
                <span className="t-btn text-brand">{t.logOut}</span>
              </Tap>
            )}
            <div className={row}><Icon name="computer" className="text-text-2" /><span><span className="t-body block">{t.devMine}</span><span className="t-meta block text-text-2">{t.devMineSub}</span></span></div>
          </Scroll>
          {normal && <Actions><Btn onClick={() => go("d2b")}>{t.devNormalBtn}</Btn></Actions>}
        </Page>
      </div>
      <AnimatePresence>
        {ask && <Scrim key="s" onClick={() => setAsk(false)} />}
        {ask && (
          <Alert key="a" title={t.devLogoutAsk} onClose={() => setAsk(false)} actions={<><AlertBtn onClick={() => setAsk(false)}>{t.cancel}</AlertBtn><AlertBtn onClick={() => { go("d2b"); toast(t.ds1Done); }}>{t.logOut}</AlertBtn></>}>
            <p className="t-body mt-3">{t.devLogoutBody}</p>
          </Alert>
        )}
      </AnimatePresence>
    </div>
  );
}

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
          <div className="mt-8 flex justify-center gap-4" role="status" aria-label={f("pinDigits", n)}>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`size-4 rounded-full border-2 ${i < n ? "border-text bg-text" : "border-text-2"}`} />)}
          </div>
        </Scroll>
        <div className="grid shrink-0 grid-cols-3 gap-2 px-6 pb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <Tap key={d} onClick={add} className="t-title min-h-16 rounded-[32px] bg-bg-2">{d}</Tap>)}
          <span />
          <Tap onClick={add} className="t-title min-h-16 rounded-[32px] bg-bg-2">0</Tap>
          <Tap onClick={del} aria-label={t.pinDelete} className="grid min-h-16 place-items-center rounded-[32px]"><Icon name="backspace" /></Tap>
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
      <Scroll className="px-4">
        <h2 className="t-title mt-2">{t.d3Title}</h2>
        <p className="t-body mt-2">{t.d3Body}</p>
        <Quote className="mt-6 ml-9">{t.d3Msg}</Quote>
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
                <button type="button" role="checkbox" aria-checked={on} onClick={() => flip(c)} className="flex min-h-16 w-full items-center gap-4 px-4 py-2 text-left">
                  <Avatar group={GROUPS.has(c)} /><span className="t-body min-w-0 flex-1 truncate">{c}</span>
                  <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full border-2 ${on ? "border-brand bg-brand text-on-brand" : "border-text-2"}`}>{on && <Icon name="check" size={16} />}</span>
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
          <span className="grid size-14 place-items-center rounded-full bg-bg-2"><Icon name="lock" size={28} /></span>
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
      <Scroll className="px-4">
        <div className="flex min-h-full flex-col justify-center py-6">
          {!stuck && <span className="mb-6 ml-2 grid size-14 place-items-center rounded-full bg-success-bg text-success"><Icon name="check" size={28} /></span>}
          <h1 className="t-title px-2">{stuck ? t.d5StuckTitle : t.d5Title}</h1>
          <p className="t-body mt-2 px-2">{stuck ? t.d5StuckBody : t.d5Body}</p>
          <ul className="-mx-2 mt-4">{rows.map(([x, ok], i) => <Step key={x} n={i + 1} state={ok ? "done" : "left"} title={x} />)}</ul>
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
