"use client";
import { useEffect, useState } from "react";
import { useEnv } from "@/lib/proto";
import { Glyph } from "./ios";
import { Actions, Btn, Group, InlineError, Page, Quote, Scroll, Success, TopBar } from "./ui";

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
      <Scroll className="px-5">
        <h2 className="t-title mt-2">{t.b5Title}</h2>
        <div className="mt-3"><Success>{t.fileDeleted}</Success></div>
        <Group className="mt-5 mb-3">
          <section className="px-4 py-[13px]">
            <h3 className="t-body med flex items-start gap-3"><Glyph name="group" size={22} className="text-text-2" /><span>{t.warnGroup}</span></h3>
            <Quote className="mt-3 mb-1 ml-9">{f(sc.via === "sms" ? "warnGroupMsgSms" : "warnGroupMsg")}</Quote>
          </section>
          <section className="px-4 py-[13px]">
            <h3 className="t-body med flex items-start gap-3"><Glyph name="message" size={22} className="text-text-2" /><span>{t.tellRohan}</span></h3>
            <p className="t-body mt-1 ml-[34px] text-text-2">{t.tellRohanBy}</p>
          </section>
        </Group>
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
          <span className="grid size-16 place-items-center rounded-full bg-brand text-on-brand"><Glyph name="check" size={36} className="draw" /></span>
          <h1 className="t-title mt-5">{t.b6Title}</h1>
          <p className="t-body mt-2">{t.b6Body}</p>
        </div>
      </Scroll>
      <Actions>
        <Btn onClick={() => go("b7")}>{t.backToChat}</Btn>
      </Actions>
    </Page>
  );
}
