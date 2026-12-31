"use client";
import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { SENT, treat, WAIT_SECONDS } from "@/data/files";
import { useEnv } from "@/lib/proto";
import { Btn, Quote, Sheet } from "./ui";

const callStep = "b3";

/** Every sheet: heading, body, actions. 8 under the heading, 24 above the actions, 8 between them. */
const Body = ({ children }: { children: ReactNode }) => <div className="t-body mt-2 flex flex-col gap-3">{children}</div>;
const Acts = ({ children }: { children: ReactNode }) => <div className="mt-6 flex flex-col gap-2">{children}</div>;

export function CheckSheet() {
  const { t, sc, go } = useEnv();
  const kind = treat(sc.file).sheet ? sc.file : "apk";
  const file = SENT[kind];
  const calm = file.group === "pdfcode"; // often an honest file, so no talk of hacking and no first-hour help
  return (
    <Sheet title={t[file.title!]} sub={sc.chat === "family" ? t.b2From : undefined} onClose={() => go("b1")}>
      <Body><p>{t[file.body!]}</p>{!calm && <p>{t.checkFirst}</p>}</Body>
      <Acts>
        <Btn icon="call" onClick={() => go(callStep, { via: "call" })}>{t.callRohan}</Btn>
        <Btn kind="tonal" icon="message" onClick={() => go("b-sms", { via: "sms" })}>{t.smsRohan}</Btn>
        <Btn kind="text" onClick={() => go(treat(kind).wait && WAIT_SECONDS > 0 ? "b-wait" : "b-handoff")}>{t.openAnyway}</Btn>
        {!calm && <Btn kind="danger" onClick={() => go("c-internet")}>{t.alreadyOpened}</Btn>}
      </Acts>
    </Sheet>
  );
}

export function AskSheet() {
  const { t, go } = useEnv();
  return (
    <Sheet title={t.b4Title} onClose={() => go("b1")}>
      <Acts>
        <Btn onClick={() => go("b5")}>{t.b4No}</Btn>
        <Btn kind="tonal" onClick={() => go("b-yes")}>{t.b4Yes}</Btn>
        <Btn kind="text" onClick={() => go("b-missed")}>{t.b4Couldnt}</Btn>
      </Acts>
    </Sheet>
  );
}

export function MissedSheet() {
  const { t, go, toast } = useEnv();
  return (
    <Sheet title={t.naTitle} onClose={() => go("b1")}>
      <Body>{t.naBody}</Body>
      <Acts>
        <Btn icon="call" onClick={() => go(callStep, { call: "answers", via: "call" })}>{t.tryAgain}</Btn>
        <Btn kind="tonal" icon="message" onClick={() => go("b-sms", { via: "sms" })}>{t.smsRohan}</Btn>
        <Btn kind="text" onClick={() => { go("b1"); toast(t.remindSet); }}>{t.remind30}</Btn>
      </Acts>
    </Sheet>
  );
}

export function NoSignalSheet() {
  const { t, go } = useEnv();
  return (
    <Sheet title={t.offTitle} onClose={() => go("b1")}>
      <Body>{t.offBody}</Body>
      <Acts><Btn onClick={() => go("b1")}>{t.okClose}</Btn></Acts>
    </Sheet>
  );
}

/** Waits for as long as it takes. "Show his reply" is beside the phone, or in the bar on a phone. */
export function SmsSheet() {
  const { t, f, go, step } = useEnv();
  const replied = step === "b-reply";
  return (
    <Sheet title={replied ? t.smsReplyTitle : t.smsTitle} onClose={() => go("b1")}>
      <div className="mt-4 flex flex-col gap-2" aria-live="polite">
        <Quote sms className="ml-12 self-end">{f("smsText")}</Quote>
        {replied && <p className="t-body mr-12 self-start rounded-[17px] bg-sms px-3 py-2">{t.smsReply}</p>}
      </div>
      {!replied && <p className="t-body mt-4">{t.smsWaiting}</p>}
      <Acts>
        {replied ? <Btn onClick={() => go("b5", { via: "sms" })}>{t.smsNext}</Btn> : <Btn icon="call" onClick={() => go(callStep, { via: "call" })}>{t.callInstead}</Btn>}
      </Acts>
    </Sheet>
  );
}

export function YesSheet() {
  const { t, go, toast } = useEnv();
  return (
    <Sheet title={t.yesTitle} onClose={() => go("b1")}>
      <Body>{t.yesBody}</Body>
      <Acts>
        <Btn onClick={() => { go("b1", { asked: "yes" }); toast(t.yesSent); }}>{t.yesAsk}</Btn>
        <Btn kind="text" onClick={() => go("b-handoff", { asked: "confirmed" })}>{t.openAnyway}</Btn>
      </Acts>
    </Sheet>
  );
}

const WAIT = WAIT_SECONDS;
export function WaitSheet() {
  const { t, f, go, still } = useEnv();
  const [left, setLeft] = useState(still ? 3 : WAIT);
  useEffect(() => {
    if (still) return;
    const end = Date.now() + WAIT * 1000; // counted from the clock, so a busy phone never makes the wait longer
    const id = setInterval(() => {
      const s = Math.ceil((end - Date.now()) / 1000);
      if (s > 0) return flushSync(() => setLeft(s));
      clearInterval(id); flushSync(() => go("b-handoff"));
    }, 200);
    return () => clearInterval(id);
  }, [still, go]);
  const C = 2 * Math.PI * 44;
  return (
    <Sheet title={f("waitTitle", left)} onClose={() => go("b1")}>
      <Body>{t.waitBody}</Body>
      <div className="relative mx-auto my-6 grid size-28 place-items-center" role="timer" aria-label={f("secondsLeft", left)}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 text-brand" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--divider)" strokeWidth="5" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - left / Math.max(1, WAIT))} style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <span className="t-title tabular-nums" aria-hidden="true">{left}</span>
      </div>
      <Btn onClick={() => go("b1")}>{t.waitCancel}</Btn>
    </Sheet>
  );
}
