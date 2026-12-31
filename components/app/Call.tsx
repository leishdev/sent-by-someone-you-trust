"use client";
/* The phone call, simulated. Nothing is ever dialled. */
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { onComputer } from "@/data/flows";
import { fileName, SENT } from "@/data/files";
import { PEOPLE, whoIs } from "@/data/recovery";
import { useEnv } from "@/lib/proto";
import type { GlyphName } from "./ios";
import { Glyph } from "./ios";
import { Facts, Page, Scroll, Tap } from "./ui";

const clock = (s: number) => [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
const openedAt = (step: string) => `${PEOPLE[whoIs(step)].opened}\u00a0pm`;
/** What to say to the bank: one sentence, with the time the file was opened */
export const useBankSay = () => { const { f, sc, step } = useEnv(); return f(onComputer(step, sc) ? "bankSayPc" : "bankSay", openedAt(step)); };
/** What 1930 asks for */
export function useFacts(): [string, string][] {
  const { t, f, sc, step } = useEnv();
  const rohan = whoIs(step) === "rohan";
  return [[t.factWhat, onComputer(step, sc) ? t.factWhatPc : t.factWhatV], [t.factWhen, f("factWhenV", openedAt(step))],
    [t.factName, rohan ? SENT.apk.name : fileName(sc.file)], rohan ? [t.sentTo, t.sentToV] : [t.factFrom, t.factFromV]];
}

export function CallScreen({ to }: { to: "rohan" | "bank" | "1930" }) {
  const { t, sc, step, go, still, toast } = useEnv();
  const facts = useFacts();
  const say = useBankSay();
  const p = PEOPLE[whoIs(step)].p;
  const fails = to === "rohan" ? sc.call === "missed" : sc.help === "fail";
  const [sec, setSec] = useState(still ? 12 : -2);
  const name = to === "rohan" ? t.rohan : to === "bank" ? t.bank : t.helpline;

  useEffect(() => {
    if (still) return;
    const from = Date.now(); // counted from the clock, so a busy phone never falls behind
    const id = setInterval(() => { const s = Math.floor((Date.now() - from) / 1000) - 2; flushSync(() => setSec(s)); }, 250);
    return () => clearInterval(id);
  }, [still]);
  const next = () => {
    if (to === "rohan") go(fails ? "b-missed" : "b4");
    else if (fails) go(`${p}-${to}-fail`, { help: "ok" });
    else go(to === "bank" ? `${p}-1930` : `${p}-remove`);
  };
  // An unanswered call says so and waits. Nothing moves on until "End call" is tapped.
  const ringing = sec < 0;
  const pads: [GlyphName, string, (() => void) | null][] = [
    ["speaker", t.speaker, null], ["video", t.videoCall, null], ["muted", t.mute, null],
    ["addPerson", t.addCall, null], ["end", t.endCall, next], ["keypad", t.keypad, null],
  ];

  return (
    <Page className="bg-[#161618]">
      <Scroll className="px-4">
        <div className="call-top text-center">
          <p className="t-body text-[#b9bcbf] tabular-nums" role="timer" aria-live="off">{ringing ? t.calling : fails ? (to === "rohan" ? t.noAnswer : t.noConnect) : clock(sec + (still ? 0 : 1))}</p>
          <h1 className={to === "rohan" ? "t-large mt-1" : "t-title mt-1"}>{name}</h1>
          {to === "rohan" && <p className="t-body mt-1 text-[#b9bcbf]">{t.mobile}</p>}
        </div>
        {to === "bank" && <section className="mt-8"><h2 className="t-body">{t.rBankBody}</h2><p className="t-say mt-2">{say}</p></section>}
        {to === "1930" && <section className="mt-8"><h2 className="t-body">{t.r1930Body}</h2><Facts rows={facts} className="mt-1" /></section>}
      </Scroll>
      {/* Outside the scroller, so ending the call is always on screen */}
      <div className="call-pads shrink-0 px-4">
        <ul className="mx-auto grid max-w-[310px] grid-cols-3">
          {pads.map(([icon, label, act]) => (
            <li key={icon} className="flex min-w-0 justify-center">
              <Tap onClick={act ?? (() => toast(t.notInDemo))} className="flex min-w-0 max-w-full flex-col items-center gap-2 text-center">
                <span className={`pad grid place-items-center rounded-full ${act ? "bg-[#e5352b]" : "bg-[#38383b]"}`}><Glyph name={icon} size={act ? 38 : 32} /></span>
                <span className="t-meta max-w-full">{label}</span>
              </Tap>
            </li>
          ))}
        </ul>
        <p className="call-note t-meta text-center text-[#b9bcbf]">{t.simulated}</p>
      </div>
    </Page>
  );
}
