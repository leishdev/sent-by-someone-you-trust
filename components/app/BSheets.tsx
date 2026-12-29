"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useEnv } from "@/lib/proto";
import { Btn, Quote, Sheet } from "./ui";

const callStep = "b3";

export function CheckSheet() {
  const { t, sc, go } = useEnv();
  const app = sc.file === "apk" || sc.file === "safe";
  return (
    <Sheet title={app ? t.b2Title : t.b2TitleArchive} sub={sc.chat === "family" ? t.b2From : undefined} onClose={() => go("b1")}>
      <p className="t-body mt-3">{app ? t.b2Body : t.b2BodyArchive}</p>
      <h3 className="t-body med mt-5">{t.checkFirst}</h3>
      <div className="mt-3 flex flex-col">
        <Btn icon="call" onClick={() => go(callStep, { via: "call" })}>{t.callRohan}</Btn>
        <p className="t-meta mt-2 mb-4 text-center text-text-2">{t.callCaption}</p>
        <Btn kind="tonal" icon="sms" onClick={() => go("b-sms", { via: "sms" })}>{t.smsRohan}</Btn>
        <Btn kind="text" className="mt-2" onClick={() => go("b-wait")}>{t.openAnyway}</Btn>
        <Btn kind="danger" onClick={() => go("c1", { who: "papa" })}>{t.alreadyOpened}</Btn>
      </div>
    </Sheet>
  );
}

export function AskSheet() {
  const { t, go } = useEnv();
  return (
    <Sheet title={t.b4Title} onClose={() => go("b1")}>
      <div className="mt-6 flex flex-col gap-2">
        <Btn onClick={() => go("b5")}>{t.b4No}</Btn>
        <Btn kind="tonal" onClick={() => go("b-yes")}>{t.b4Yes}</Btn>
        <Btn kind="text" onClick={() => go("b-missed")}>{t.b4Couldnt}</Btn>
      </div>
    </Sheet>
  );
}

export function MissedSheet() {
  const { t, go, toast } = useEnv();
  return (
    <Sheet title={t.naTitle} onClose={() => go("b1")}>
      <p className="t-body mt-3">{t.naBody}</p>
      <div className="mt-6 flex flex-col gap-2">
        <Btn icon="call" onClick={() => go(callStep, { call: "answers", via: "call" })}>{t.tryAgain}</Btn>
        <Btn kind="tonal" icon="sms" onClick={() => go("b-sms", { via: "sms" })}>{t.smsRohan}</Btn>
        <Btn kind="text" onClick={() => { go("b1"); toast(t.remindSet); }}>{t.remind30}</Btn>
      </div>
    </Sheet>
  );
}

export function OfflineSheet() {
  const { t, go, sc, toast } = useEnv();
  const [tries, setTries] = useState(0);
  return (
    <Sheet title={t.offTitle} onClose={() => go("b1")}>
      <p className="t-body mt-3">{t.offBody}</p>
      <div className="mt-6 flex flex-col gap-2">
        <Btn onClick={() => { if (tries || sc.net === "online") go("b2", { net: "online" }); else { setTries(1); toast(t.offStill); } }}>{t.tryAgain}</Btn>
        <Btn kind="text" onClick={() => go("b1")}>{t.okClose}</Btn>
      </div>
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
        <p className="t-body ml-10 self-end rounded-2xl bg-bg-2 px-4 py-3">{f("smsText")}</p>
        {replied
          ? <p className="t-body med mr-10 self-start rounded-2xl bg-tonal px-4 py-3 text-on-tonal">{t.smsReply}</p>
          : <p className="t-body mt-3 flex items-start gap-2 text-text-2"><Icon name="schedule" size={20} className="mt-[1px]" /><span>{t.smsWaiting}</span></p>}
      </div>
      <div className="mt-6 flex flex-col gap-2">
        {replied ? <Btn onClick={() => go("b5", { via: "sms" })}>{t.smsNext}</Btn> : <Btn icon="call" onClick={() => go(callStep, { via: "call" })}>{t.callInstead}</Btn>}
        <Btn kind="text" onClick={() => go("b1")}>{t.close}</Btn>
      </div>
    </Sheet>
  );
}

export function YesSheet() {
  const { t, go, toast } = useEnv();
  return (
    <Sheet title={t.yesTitle} onClose={() => go("b1")}>
      <p className="t-body mt-3">{t.yesBody}</p>
      <div className="mt-6 flex flex-col gap-2">
        <Btn onClick={() => { go("b1", { asked: "yes" }); toast(t.yesSent); }}>{t.yesAsk}</Btn>
        <Btn kind="text" onClick={() => go("b-wait")}>{t.openAnyway}</Btn>
      </div>
    </Sheet>
  );
}

const WAIT = 10;
export function WaitSheet() {
  const { t, f, go, still } = useEnv();
  const [left, setLeft] = useState(still ? 7 : WAIT);
  useEffect(() => {
    if (still) return;
    if (left <= 0) { go("b-install"); return; }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left, still, go]);
  const C = 2 * Math.PI * 44;
  return (
    <Sheet title={f("waitTitle", left)} onClose={() => go("b1")}>
      <p className="t-body mt-3">{t.waitBody}</p>
      <div className="relative mx-auto my-6 grid size-28 place-items-center" role="timer" aria-label={f("secondsLeft", left)}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 text-brand" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--divider)" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - left / WAIT)} style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <span className="t-title tabular-nums" aria-hidden="true">{left}</span>
      </div>
      <Btn onClick={() => go("b1")}>{t.waitCancel}</Btn>
    </Sheet>
  );
}
