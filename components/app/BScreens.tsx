"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useEnv } from "@/lib/proto";
import { Actions, Btn, InlineError, Page, Quote, Scroll, Success, TopBar } from "./ui";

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
    <Page>
      <TopBar title={t.b5Bar} onBack={() => go("b1")} />
      <Scroll className="px-4">
        <h2 className="t-title mt-2">{t.b5Title}</h2>
        <div className="mt-4"><Success>{t.fileDeleted}</Success></div>
        <section className="mt-6">
          <h3 className="t-body med flex items-start gap-3"><Icon name="group" className="text-text-2" /><span>{t.warnGroup}</span></h3>
          <Quote className="mt-2 ml-9">{f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")}</Quote>
        </section>
        <section className="mt-6 pb-4">
          <h3 className="t-body med flex items-start gap-3"><Icon name="sms" className="text-text-2" /><span>{t.tellRohan}</span></h3>
          <p className="t-body mt-1 ml-9 text-text-2">{t.tellRohanBy}</p>
        </section>
      </Scroll>
      <Actions>
        {failed && !busy && <InlineError>{t.sendFail}</InlineError>}
        <Btn busy={busy} aria-disabled={busy} onClick={() => !busy && setBusy(true)}>{busy ? t.sending : failed ? t.tryAgain : t.sendBoth}</Btn>
        <Btn kind="text" onClick={() => toast(t.reported)}>{t.report}</Btn>
        <p className="sr-only" aria-live="polite">{busy ? t.sending : ""}</p>
      </Actions>
    </Page>
  );
}

export function SentScreen() {
  const { t, go } = useEnv();
  return (
    <Page>
      <Scroll className="px-6">
        <div className="flex min-h-full flex-col items-center justify-center text-center">
          <span className="grid size-16 place-items-center rounded-full bg-success-bg text-success"><Icon name="check" size={32} /></span>
          <h1 className="t-title mt-6">{t.b6Title}</h1>
          <p className="t-body mt-2">{t.b6Body}</p>
        </div>
      </Scroll>
      <Actions>
        <Btn onClick={() => go("b7")}>{t.backToChat}</Btn>
        <Btn kind="text" onClick={() => go("d0b")}>{t.rohan}: {t.dSmsLink}</Btn>
      </Actions>
    </Page>
  );
}
