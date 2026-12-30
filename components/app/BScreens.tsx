"use client";
import { useEffect, useState } from "react";
import { useEnv } from "@/lib/proto";
import { Btn, Group, InlineError, Quote, Screen, Step, Tick } from "./ui";

export function WarnScreen() {
  const { t, f, sc, step, go, toast } = useEnv();
  const failed = step === "b-failed";
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => { setBusy(false); if (sc.send === "fail" && !failed) go("b-failed"); else go("b6", { send: "ok" }); }, 1200);
    return () => clearTimeout(id);
  }, [busy, sc.send, failed, go]);
  return (
    <Screen bar={t.b5Bar} onBack={() => go("b1")} heading={t.b5Title} sub={t.fileDeleted} actions={<>
      {failed && !busy && <InlineError>{t.sendFail}</InlineError>}
      <Btn busy={busy} aria-disabled={busy} onClick={() => !busy && setBusy(true)}>{busy ? t.sending : failed ? t.tryAgain : t.sendBoth}</Btn>
      <Btn kind="text" onClick={() => toast(t.reported)}>{t.report}</Btn>
      <p className="sr-only" aria-live="polite">{busy ? t.sending : ""}</p>
    </>}>
      {/* The two messages in full, so nothing is sent that hasn't been read */}
      {[[t.toFamily, f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")], [t.toRohan, t.dSms]].map(([to, msg]) => (
        <section key={to} className="mb-6 flex flex-col gap-2 last:mb-0">
          <h2 className="t-body text-text-2">{to}</h2>
          <Quote className="ml-12">{msg}</Quote>
        </section>
      ))}
    </Screen>
  );
}

export function SentScreen() {
  const { t, go } = useEnv();
  return (
    <Screen mark={<Tick />} heading={t.b6Title} sub={t.b6Body} actions={<Btn onClick={() => go("b7")}>{t.backToChat}</Btn>}>
      <Group as="ul">{[[t.fileDeleted, ""], [t.s4Done, "8:06 pm"], [t.smsSent, "8:06 pm"]].map(([x, at], i) => <Step key={x} n={i + 1} state="done" title={x} meta={at} />)}</Group>
    </Screen>
  );
}
