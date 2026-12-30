"use client";
import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { TIMES } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { useBankSay, useFacts } from "./Call";
import { Glyph } from "./ios";
import { Alert, AlertBtn, Btn, Facts, Group, InlineError, Page, Screen, Scrim, Scroll, Step, Tap, Tick, TopBar } from "./ui";

const Chevron = () => <Glyph name="chevron" size={16} className="text-[#77777b]" />;
export function PrivacyScreen() {
  const { t, sc, step, go, toast } = useEnv();
  const ask = step === "c-off";
  const on = sc.check === "on";
  const rows = [[t.lastSeen, t.myContacts], [t.profilePhoto, t.myContacts], [t.readReceipts, t.on], [t.appLock, t.off]];
  const row = "flex min-h-[54px] w-full flex-wrap items-center gap-x-3 px-4 py-4 text-left";
  return (
    <div className="relative h-full">
      <div className="h-full" inert={ask}>
        <Page>
          <TopBar title={t.privacy} onBack={() => go("b1")} />
          <Scroll className="px-5">
            <Group className="plain-rows mt-3">
              {rows.map(([a, b]) => (
                <Tap key={a} onClick={() => toast(t.notInDemo)} className={row}><span className="t-body flex-1">{a}</span><span className="t-body flex items-center gap-2 text-text-2">{b}<Chevron /></span></Tap>
              ))}
            </Group>
            <Group className="mt-8">
              <button type="button" role="switch" aria-checked={on} onClick={() => (on ? go("c-off") : go("c0", { check: "on" }))} className={`press ${row} flex-nowrap!`}>
                <span className="t-body flex-1">{t.checkRisky}</span>
                <span aria-hidden="true" className={`flex h-[31px] w-[51px] shrink-0 rounded-full p-0.5 transition-colors duration-200 ${on ? "bg-brand" : "bg-[#6a6a6e]"}`}><span className={`size-[27px] rounded-full bg-white transition-transform duration-200 ${on ? "translate-x-5" : ""}`} /></span>
              </button>
            </Group>
            <p className="t-sub mt-2 px-4 text-text-2">{t.checkRiskySub}</p>
            <Group className="mt-8 mb-6">
              <Tap onClick={() => go("c1")} className={row}><span className="min-w-0 flex-1"><span className="t-body block text-danger">{t.iOpened}</span><span className="t-sub block text-text-2">{t.iOpenedSub}</span></span><Chevron /></Tap>
            </Group>
          </Scroll>
        </Page>
      </div>
      <AnimatePresence>
        {ask && <Scrim key="s" onClick={() => go("c0")} />}
        {ask && (
          <Alert key="a" title={t.offAskTitle} onClose={() => go("c0")} actions={<><AlertBtn onClick={() => go("c0")}>{t.keepOn}</AlertBtn><AlertBtn danger onClick={() => go("c0", { check: "off" })}>{t.turnOff}</AlertBtn></>}>
            <p className="t-body">{t.offAskBody}</p>
          </Alert>
        )}
      </AnimatePresence>
    </div>
  );
}

const DONE: Record<string, number> = { c1: 0, c1b: 1, "c-nobank": 1, c2: 2, "c-no1930": 2, c2b: 3, c2c: 4, c3: 5 };
const START = [2, 3, 14, 15, 18, 23];

/** Papa's first hour. Rohan's own steps are in DScreens, because he also has an account to win back. */
export function FirstHour() {
  const { t, f, sc, step, go, toast, still } = useEnv();
  const n = DONE[step];
  const facts = useFacts();
  const say = useBankSay();
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setExtra((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, [still]);
  const over = sc.timer === "over";
  const st = (i: number) => (i < n ? "done" : i === n ? "now" : "todo") as "done" | "now" | "todo";
  const meta = (i: number) => (i < n ? TIMES.done[i] : undefined);
  const back = () => go("b1");

  if (n === 5) return (
    <Screen bar={t.cBar} onBack={back} mark={<Tick />} heading={t.c3Title} sub={t.c3Keep} actions={<>
      <Btn onClick={() => toast(t.shared)}>{t.share}</Btn>
      <Btn kind="text" onClick={back}>{t.c3Finish}</Btn>
    </>}>
      <Group as="ol">{[t.s1Done, t.s2Done, t.s3Done, t.s4Done, t.s5Done].map((x, i) => <Step key={x} n={i + 1} state="done" title={x} meta={meta(i)} fresh={i === 4} />)}</Group>
      <p className="t-body mt-6">{t.c3Body}</p>
    </Screen>
  );

  return (
    <Screen bar={t.cBar} onBack={back} heading={n === 0 ? t.c1Title : f("cProgress", n)}
      sub={<p role="timer" aria-live="polite">{over ? `${t.startedOver}. ${t.notTooLate}` : f("started", START[n] + extra)}</p>}>
      <Group as="ol">
        <Step n={1} state={st(0)} fresh={n === 1} title={n > 0 ? t.s1Done : t.s1} meta={meta(0)}>
          <p className="t-body">{t.s1Body}</p>
          <Btn onClick={() => go("c1b")}>{t.s1Btn}</Btn>
        </Step>
        <Step n={2} state={st(1)} fresh={n === 2} title={n > 1 ? t.s2Done : t.s2} meta={meta(1)}>
          <p className="t-body text-text-2">{t.s2Body}</p>
          <p className="t-body -mt-2">{say}</p>
          {step === "c-nobank" && <InlineError>{t.callFail}</InlineError>}
          <Btn icon="call" onClick={() => go("c-bank")}>{step === "c-nobank" ? t.tryAgain : t.s2Btn}</Btn>
        </Step>
        <Step n={3} state={st(2)} fresh={n === 3} title={n > 2 ? t.s3Done : t.s3} meta={meta(2)}>
          <p className="t-body text-text-2">{t.s3Body}</p>
          <Facts rows={facts} className="-my-3" />
          {step === "c-no1930" && <InlineError>{t.callFail}</InlineError>}
          <Btn icon="call" onClick={() => go("c-1930")}>{step === "c-no1930" ? t.tryAgain : t.s3Btn}</Btn>
        </Step>
        <Step n={4} state={st(3)} fresh={n === 4} title={n > 3 ? t.s4Done : t.s4} meta={meta(3)}>
          <p className="t-body text-text-2">{t.s4Body}</p>
          <p className="t-body -mt-2">{f("s4Msg")}</p>
          <Btn icon="message" onClick={() => { go("c2c"); toast(t.s4Done); }}>{t.s4Btn}</Btn>
        </Step>
        <Step n={5} state={st(4)} title={t.s5} meta={meta(4)}>
          <p className="t-body">{t.s5Body}</p>
          <div className="flex flex-col gap-2">
            <Btn onClick={() => go("c3")}>{t.s5Btn}</Btn>
            <Btn kind="text" onClick={() => toast(t.s5Toast)}>{t.s5Link}</Btn>
          </div>
        </Step>
      </Group>
    </Screen>
  );
}
