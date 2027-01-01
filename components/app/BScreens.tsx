"use client";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useEnv } from "@/lib/proto";
import { Btn, Facts, Group, InlineError, Quote, Screen } from "./ui";

export function WarnScreen() {
  const { t, f, sc, step, go, toast } = useEnv();
  const failed = step === "b-failed";
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => flushSync(() => { setBusy(false); if (sc.send === "fail" && !failed) go("b-failed"); else go("b6", { send: "ok" }); }), 1200);
    return () => clearTimeout(id);
  }, [busy, sc.send, failed, go]);
  return (
    <Screen bar={t.b5Bar} onBack={() => go("b1")} line={t.fileDeleted} heading={t.b5Title}
      note={failed && !busy && <InlineError>{t.sendFail}</InlineError>}
      main={<Btn busy={busy} aria-disabled={busy} onClick={() => !busy && setBusy(true)}>{busy ? t.sending : failed ? t.tryAgain : t.sendBoth}</Btn>}
      second={<Btn kind="text" onClick={() => toast(t.reported)}>{t.report}</Btn>}>
      <p className="sr-only" aria-live="polite">{busy ? t.sending : ""}</p>
      {/* The two messages in full, so nothing is sent that hasn't been read */}
      {[[t.toFamily, f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")], [t.toRohan, t.dSms]].map(([to, msg], i) => (
        <section key={to} className="mb-6 flex flex-col gap-2 last:mb-0">
          <h2 className="t-sub text-text-2">{to}</h2>
          <Quote sms={i === 1} className="ml-12">{msg}</Quote>
        </section>
      ))}
    </Screen>
  );
}

export function SentScreen() {
  const { t, go } = useEnv();
  return (
    <Screen mark="done" line={t.finished} heading={t.b6Title} body={<p>{t.b6Body}</p>} main={<Btn onClick={() => go("b7")}>{t.backToChat}</Btn>}>
      <Group><Facts className="px-4 py-1" rows={[[t.familyShort, "8:06\u00a0pm"], [t.toRohanShort, "8:06\u00a0pm"], [t.factDeleted, t.factDeletedV]]} /></Group>
    </Screen>
  );
}
