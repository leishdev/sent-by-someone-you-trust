"use client";
/* The one recovery, for Papa and for Rohan. Who, when and what order come from data/recovery.ts. */
import { flushSync } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";
import { CHAT_COUNT, FAMILY_COUNT } from "@/data/cast";
import { onComputer } from "@/data/flows";
import { ACCOUNT, minutesSince, MONEY, PEOPLE, slugOf, whoIs, type Slug } from "@/data/recovery";
import type { Strings } from "@/data/strings/en";
import { useEnv } from "@/lib/proto";
import { useBankSay, useFacts } from "./Call";
import { Glyph } from "./ios";
import { Btn, Facts, Group, InlineError, Quote, Screen, StepList, Tap } from "./ui";

const TITLE: Record<Slug, keyof Strings> = { internet: "rInternet", bank: "rBank", "1930": "r1930", remove: "rRemove", online: "rOnline", devices: "rDevices", pin: "rPin", tell: "rTell" };
const pm = (x: string) => `${x}\u00a0pm`;

/** Where the person is, and everything the screens need to say it */
export function useRecovery() {
  const env = useEnv();
  const { step, sc, t, f, go } = env;
  const who = whoIs(step), me = PEOPLE[who], pc = onComputer(step, sc);
  const slug = slugOf(step) ?? "internet";
  const money = (MONEY as readonly Slug[]).includes(slug);
  const part: readonly Slug[] = money ? MONEY : ACCOUNT;
  const n = part.indexOf(slug);
  const title = (s: Slug) => t[pc && s === "internet" ? "rInternetPc" : pc && s === "remove" ? "rRemovePc" : TITLE[s]];
  const all: Slug[] = [...MONEY, ...ACCOUNT];
  const i = all.indexOf(slug);
  return {
    ...env, who, me, pc, slug, money, n, title, titles: part.map(title), part: money ? t.partMoney : t.partAccount,
    line: f("stepOf", n + 1),
    to: (s: string, patch?: Parameters<typeof go>[1]) => go(`${me.p}-${s}`, patch),
    back: () => go(i === 0 ? me.before : `${me.p}-${all[i - 1]}`),
  };
}

export function RecoveryStep() {
  const r = useRecovery();
  const { t, f, sc, step, slug, who, pc, to, go, still, toast } = r;
  const say = useBankSay(), facts = useFacts();
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setExtra((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, [still]);
  const failed = step.endsWith("-fail");
  const rohan = who === "rohan";

  const S: Record<Slug, { body: ReactNode; more?: ReactNode; main: ReactNode; second?: ReactNode }> = {
    internet: { body: pc ? t.rInternetPcBody : t.rInternetBody, main: <Btn onClick={() => to("bank")}>{pc ? t.rInternetPcBtn : t.rInternetBtn}</Btn> },
    bank: { body: t.rBankBody, more: <p className="t-say">{say}</p>, main: <Btn icon="call" onClick={() => to("bank-call")}>{failed ? t.tryAgain : t.rBank}</Btn> },
    "1930": { body: t.r1930Body, more: <Facts rows={facts} className="-my-3" />, main: <Btn icon="call" onClick={() => to("1930-call")}>{failed ? t.tryAgain : t.r1930Btn}</Btn> },
    remove: pc
      ? { body: t.rRemovePcBody, main: <Btn onClick={() => to("done")}>{t.rRemovePcBtn}</Btn> }
      : { body: f("rRemoveBody", pm(r.me.opened)), main: <Btn onClick={() => to("online")}>{t.rRemoveBtn}</Btn>, second: <Btn kind="text" onClick={() => to("stuck")}>{t.rStuck}</Btn> },
    online: { body: t.rOnlineBody, main: <Btn onClick={() => to("devices")}>{t.rOnlineBtn}</Btn> },
    devices: {
      body: t.rDevicesBody,
      more: <Facts className="-my-3" rows={rohan ? [[t.devUnknown, t.devUnknownSub], [t.devRohan, t.devSub]] : [[t.devPapa, t.devSub]]} />,
      main: <Btn onClick={() => to("pin")}>{rohan ? t.rDevicesOut : t.rDevicesMine}</Btn>,
      second: rohan && <Btn kind="text" onClick={() => to("pin")}>{t.rDevicesMine}</Btn>,
    },
    pin: { body: t.rPinBody, main: <Btn onClick={() => to("pin-entry")}>{t.rPinBtn}</Btn> },
    tell: {
      body: rohan ? t.rTellRohan : t.rTellPapa,
      more: <><p className="t-sub text-text-2">{rohan ? t.toChats : t.toFamily}</p><Quote className="mt-2 ml-12">{rohan ? t.d3Msg : f("s4Msg")}</Quote></>,
      main: <Btn onClick={() => { to("done"); toast(rohan ? f("d3Sent", CHAT_COUNT) : f("sentPeople", FAMILY_COUNT)); }}>{rohan ? t.d3Send : t.sendFamily}</Btn>,
      second: rohan && <Btn kind="text" onClick={() => go("d-choose")}>{t.d3Choose}</Btn>,
    },
  };
  const x = S[slug];
  const ago = sc.timer === "over" ? t.openedOver : f("opened", minutesSince(r.me.opened, r.me.at[slug]) + extra);
  return (
    <Screen bar={r.part} onBack={r.back} line={r.line} heading={r.title(slug)} body={<p>{x.body}</p>}
      main={x.main} second={x.second} note={failed && <InlineError>{t.callFail}</InlineError>}>
      <p className="sr-only" aria-live="polite">{r.line}. {r.title(slug)}</p>
      {x.more && <div className="-mt-2 mb-8">{x.more}</div>}
      <StepList title={r.part} steps={r.titles} now={r.n} foot={r.money ? ago : undefined} />
    </Screen>
  );
}

/** After the last step, or after part one when the app won't go or the file was opened on a computer */
export function RecoveryDone() {
  const { t, me, pc, step, go, toast } = useRecovery();
  const stuck = step.endsWith("-stuck"), at = me.at;
  const rows: [string, string][] = [
    [pc ? t.sumPc : t.sumInternet, pm(at.internet)], [t.sumBank, pm(at.bank)], [t.sum1930, pm(at["1930"])],
    ...(pc ? [[t.sumCheck, t.sumCheckV]] : stuck ? [[t.sumAppLeft, t.sumAppLeftV]] : [[t.sumApp, pm(at.remove)], [t.sumDevices, pm(at.devices)], [t.sumPin, pm(at.pin)], [t.sumTold, pm(at.tell)]]) as [string, string][],
  ];
  return (
    <Screen mark={stuck ? "pause" : "done"} line={stuck ? t.sumInternet : t.finished}
      heading={pc ? t.donePcTitle : stuck ? t.stuckTitle : t.d5Title} body={<p>{pc ? t.donePcBody : stuck ? t.stuckBody : t.d5Body}</p>}
      main={<Btn onClick={() => toast(t.shared)}>{t.share}</Btn>}
      second={<Btn kind="text" onClick={() => { go(stuck && me.p === "d" ? "d0a" : me.after); if (!stuck && me.p === "d") toast(t.dyTitle); }}>{t.c3Finish}</Btn>}>
      <Group><Facts className="px-4 py-1" rows={rows} /></Group>
      <p className="t-sub mt-4 text-text-2">{t.alsoReport}</p>
    </Screen>
  );
}

const KEY = "min-h-[47px] rounded-[9px] bg-[#434346] text-[25px] leading-[30px]";
export function PinScreen() {
  const { t, f, to, line, part, still, step } = useRecovery();
  const [n, setN] = useState(still ? 3 : 0);
  useEffect(() => {
    if (n < 6 || still) return;
    const id = setTimeout(() => flushSync(() => to("tell")), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, still, step]);
  const add = () => setN((x) => Math.min(6, x + 1));
  const del = () => setN((x) => Math.max(0, x - 1));
  // Only the count is kept, never the digits.
  return (
    <div className="flex h-full flex-col bg-bg" onKeyDown={(e) => { if (/^\d$/.test(e.key)) add(); if (e.key === "Backspace") del(); }}>
      <div className="-mb-[var(--nb)] min-h-0 flex-1">
        <Screen bar={part} onBack={() => to("pin")} line={line} heading={t.pinTitle} body={<p>{t.pinBody}</p>}>
          <div className="flex justify-center gap-5 pt-4" role="status" aria-label={f("pinDigits", n)}>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`size-4 rounded-full border-[1.5px] ${i < n ? "border-text bg-text" : "border-text-2"}`} />)}
          </div>
        </Screen>
      </div>
      <div className="relative grid shrink-0 grid-cols-3 gap-[6px] rounded-t-[27px] bg-bg-2 px-2 pt-3 pb-[calc(var(--nb)+32px)]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <Tap key={d} onClick={add} className={KEY}>{d}</Tap>)}
        <span />
        <Tap onClick={add} className={KEY}>0</Tap>
        <Tap onClick={del} aria-label={t.pinDelete} className="grid min-h-[47px] place-items-center"><Glyph name="backspace" size={26} /></Tap>
      </div>
    </div>
  );
}
