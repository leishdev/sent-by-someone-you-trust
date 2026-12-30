"use client";
import { useEffect, useState } from "react";
import { TIMES } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import { useFacts } from "./Call";
import { Glyph } from "./ios";
import { Actions, Btn, Facts, Group, InlineError, Page, Quote, Scroll, Step, Tap, TopBar } from "./ui";

const Chevron = () => <Glyph name="chevron" size={15} className="text-[#77777b]" />;
export function PrivacyScreen() {
  const { t, go, toast } = useEnv();
  const rows = [[t.lastSeen, t.myContacts], [t.profilePhoto, t.myContacts], [t.readReceipts, t.on], [t.appLock, t.off]];
  return (
    <Page>
      <TopBar title={t.privacy} onBack={() => go("b1")} />
      <Scroll className="px-5">
        <Group className="mt-3">
          <Tap onClick={() => go("c1", { who: "papa" })} className="flex w-full items-center gap-3 px-4 py-[13px] text-left">
            <Glyph name="shield" className="text-danger" />
            <span className="min-w-0 flex-1"><span className="t-body block">{t.iOpened}</span><span className="t-meta block text-text-2">{t.iOpenedSub}</span></span>
            <Chevron />
          </Tap>
        </Group>
        <Group className="plain-rows mt-6">
          {rows.map(([a, b]) => (
            <Tap key={a} onClick={() => toast(t.notInDemo)} className="flex min-h-[52px] w-full flex-wrap items-center gap-x-3 px-4 py-[13px] text-left">
              <span className="t-body flex-1">{a}</span><span className="t-body flex items-center gap-2 text-text-2">{b}<Chevron /></span>
            </Tap>
          ))}
        </Group>
      </Scroll>
    </Page>
  );
}

const DONE: Record<string, number> = { c1: 0, c1b: 1, "c-nobank": 1, c2: 2, "c-no1930": 2, c2b: 3, c2c: 4, c3: 5 };
const START = [2, 3, 14, 15, 18, 23];

export function FirstHour() {
  const { t, f, sc, step, go, toast, still } = useEnv();
  const n = DONE[step];
  const rohan = sc.who === "rohan";
  const warned = rohan && sc.entry === "d4"; // already told all 38 chats in D3
  const facts = useFacts();
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setExtra((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, [still]);
  const over = sc.timer === "over";
  const count = n + (warned && n < 4 ? 1 : 0);
  const st = (i: number) => (i < n || (warned && i === 3) ? "done" : i === n ? "now" : "todo") as "done" | "now" | "todo";
  const meta = (i: number) => (i < n && !rohan ? TIMES.done[i] : undefined);
  const back = () => go(!rohan ? "b1" : warned ? "d4" : "d-stuck");

  if (n === 5) return (
    <Page>
      <TopBar title={t.cBar} onBack={back} />
      <Scroll className="px-5">
        <h2 className="t-title mt-2">{t.c3Title}</h2>
        <Group as="ol" className="mt-4">
          {[t.s1Done, t.s2Done, t.s3Done, t.s4Done, t.s5Done].map((x, i) => <Step key={x} n={i + 1} state="done" title={x} meta={meta(i)} fresh={i === 4} />)}
        </Group>
        <p className="t-body mt-3">{t.c3Body}</p>
        <p className="t-body med mt-3 pb-4">{t.c3Keep}</p>
      </Scroll>
      <Actions>
        <Btn onClick={() => toast(t.shared)}>{t.share}</Btn>
        <Btn kind="text" onClick={() => go(!rohan ? "b1" : warned ? "d5" : "d2c")}>{rohan ? t.dBack : t.c3Finish}</Btn>
      </Actions>
    </Page>
  );

  return (
    <Page>
      <TopBar title={t.cBar} onBack={back} />
      <Scroll className="px-5">
        <h2 className="t-title mt-2">{count === 0 || n === 0 ? t.c1Title : f("cProgress", count)}</h2>
        <p role="timer" aria-live="polite" className="t-meta med mt-2 flex items-center gap-1.5 text-text-2">
          <Glyph name="clock" size={17} /><span>{over ? t.startedOver : f("started", START[n] + extra)}</span>
        </p>
        {over && <p className="t-body med mt-3">{t.notTooLate}</p>}
        <Group as="ol" className="mt-4 mb-4">
          <Step n={1} state={st(0)} fresh={n === 1} title={n > 0 ? t.s1Done : t.s1} meta={meta(0)}>
            <p className="t-body">{t.s1Body}</p>
            <Btn onClick={() => go("c1b")}>{t.s1Btn}</Btn>
          </Step>
          <Step n={2} state={st(1)} fresh={n === 2} title={n > 1 ? t.s2Done : t.s2} meta={meta(1)}>
            <p className="t-body">{t.s2Body}</p>
            {step === "c-nobank" && <InlineError>{t.callFail}</InlineError>}
            <Btn icon="call" onClick={() => go("c-bank")}>{step === "c-nobank" ? t.tryAgain : t.s2Btn}</Btn>
          </Step>
          <Step n={3} state={st(2)} fresh={n === 3} title={n > 2 ? t.s3Done : t.s3} meta={meta(2)}>
            <p className="t-body">{t.s3Body}</p>
            <Facts rows={facts} />
            {step === "c-no1930" && <InlineError>{t.callFail}</InlineError>}
            <Btn icon="call" onClick={() => go("c-1930")}>{step === "c-no1930" ? t.tryAgain : t.s3Btn}</Btn>
          </Step>
          <Step n={4} state={st(3)} fresh={n === 4} title={st(3) === "done" ? t.s4Done : t.s4} meta={meta(3)}>
            <p className="t-body">{t.s4Body}</p>
            <Quote>{rohan ? t.d3Msg : f("s4Msg")}</Quote>
            <Btn icon="message" onClick={() => { go("c2c"); toast(t.s4Done); }}>{t.s4Btn}</Btn>
          </Step>
          <Step n={5} state={st(4)} fresh={n === 5} title={t.s5} meta={meta(4)}>
            <p className="t-body">{t.s5Body}</p>
            <div className="flex flex-col gap-2">
              <Btn onClick={() => go("c3")}>{t.s5Btn}</Btn>
              <Btn kind="text" onClick={() => toast(t.s5Toast)}>{t.s5Link}</Btn>
            </div>
          </Step>
        </Group>
      </Scroll>
    </Page>
  );
}
