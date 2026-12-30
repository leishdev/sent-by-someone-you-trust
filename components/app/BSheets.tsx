"use client";
import { useEffect, useState, type ReactNode } from "react";
import { SENT, treat, WAIT_SECONDS } from "@/data/files";
import { useEnv } from "@/lib/proto";
import { Glyph } from "./ios";
import { Btn, Quote, Sheet } from "./ui";

const callStep = "b3";

/** Every sheet: heading, body, actions. 8 under the heading, 24 above the actions, 8 between them. */
const Body = ({ children }: { children: ReactNode }) => <div className="t-body mt-2 flex flex-col gap-3">{children}</div>;
const Acts = ({ children }: { children: ReactNode }) => <div className="mt-6 flex flex-col gap-2">{children}</div>;

export function CheckSheet() {
  const { t, f, sc, go } = useEnv();
  const kind = treat(sc.file).sheet ? sc.file : "apk";
  const file = SENT[kind];
  const wait = treat(kind).wait && WAIT_SECONDS > 0;
  return (
    <Sheet title={t[file.title!]} sub={sc.chat === "family" ? t.b2From : undefined} onClose={() => go("b1")}>
      <Body><p>{t[file.body!]}</p><p>{t.checkFirst}</p></Body>
      <Acts>
        <Btn icon="call" onClick={() => go(callStep, { via: "call" })}>{t.callRohan}</Btn>
        <Btn kind="tonal" icon="message" onClick={() => go("b-sms", { via: "sms" })}>{t.smsRohan}</Btn>
        <Btn kind="text" onClick={() => go(wait ? "b-wait" : "b-handoff")}>{wait ? f("openAnywayWait", WAIT_SECONDS) : t.openAnyway}</Btn>
        <Btn kind="danger" onClick={() => go("c1")}>{t.alreadyOpened}</Btn>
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

export function OfflineSheet() {
  const { t, go, sc, toast } = useEnv();
  const [tries, setTries] = useState(0);
  return (
    <Sheet title={t.offTitle} onClose={() => go("b1")}>
      <Body>{t.offBody}</Body>
      <Acts>
        <Btn onClick={() => { if (tries || sc.net === "online") go("b2", { net: "online" }); else { setTries(1); toast(t.offStill); } }}>{t.tryAgain}</Btn>
        <Btn kind="text" onClick={() => go("b1")}>{t.okClose}</Btn>
      </Acts>
    </Sheet>
  );
}

export function SmsSheet() {
  const { t, f, go, step, still } = useEnv();
  const replied = step === "b-reply";
  useEffect(() => {
    if (replied || still) return;
    const id = setTimeout(() => go("b-reply"), 3500);
    return () => clearTimeout(id);
  }, [replied, still, go]);
  return (
    <Sheet title={replied ? t.smsReplyTitle : t.smsTitle} onClose={() => go("b1")}>
      <div className="mt-4 flex flex-col gap-2" aria-live="polite">
        <Quote className="ml-10 self-end">{f("smsText")}</Quote>
        {replied
          ? <p className="t-body mr-10 self-start rounded-[17px] bg-[#333535] px-3 py-2">{t.smsReply}</p>
          : <p className="t-body mt-3 flex items-start gap-2 text-text-2"><Glyph name="clock" size={20} className="mt-px" /><span>{t.smsWaiting}</span></p>}
      </div>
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
    if (left <= 0) { go("b-handoff"); return; }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left, still, go]);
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
