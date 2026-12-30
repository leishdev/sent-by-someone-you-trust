"use client";
/* The phone call, simulated. Nothing is ever dialled. */
import { useEffect, useState } from "react";
import { fileName } from "@/data/files";
import { TIMES } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import type { GlyphName } from "./ios";
import { Glyph } from "./ios";
import { Facts, Page, Scroll, Tap } from "./ui";

const nb = (s: string) => s.replace(" ", "\u00a0");
/** What to say to the bank: one sentence. Papa opened the file at 8:14, Rohan's phone had the app from 7:55. */
export const useBankSay = () => { const { f, step } = useEnv(); return f("bankSay", nb(step.startsWith("d") ? TIMES.installed : TIMES.opened)); };
/** What 1930 asks for */
export function useFacts(): [string, string][] {
  const { t, f, sc } = useEnv();
  return [[t.factWhat, t.factWhatV], [t.factWhen, f("factWhenV", nb(TIMES.opened))], [t.factName, fileName(sc.file)], [t.factFrom, t.factFromV]];
}

export function CallScreen({ to }: { to: "rohan" | "bank" | "1930" }) {
  const { t, sc, step, go, still, toast } = useEnv();
  const facts = useFacts();
  const say = useBankSay();
  const sender = step.startsWith("d"); // Rohan's own call to his bank
  const fails = to === "rohan" ? sc.call === "missed" : !sender && sc.help === "fail";
  const [sec, setSec] = useState(still ? 12 : -2);
  const name = to === "rohan" ? t.rohan : to === "bank" ? t.bank : t.helpline;

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [still]);
  const next = () => {
    if (to === "rohan") go(fails ? "b-missed" : "b4");
    else if (sender) go("d2c");
    else if (to === "bank") go(fails ? "c-nobank" : "c2", { help: "ok" });
    else go(fails ? "c-no1930" : "c2b", { help: "ok" });
  };
  useEffect(() => { if (fails && sec >= 1) next(); }); // rings out
  const ringing = sec < 0 || fails;
  const pads: [GlyphName, string, (() => void) | null][] = [
    ["speaker", t.speaker, null], ["video", t.videoCall, null], ["muted", t.mute, null],
    ["addPerson", t.addCall, null], ["end", t.endCall, next], ["keypad", t.keypad, null],
  ];

  return (
    <Page className="bg-[#161618]">
      <Scroll className="px-5">
        <div className="call-top text-center">
          <p className="t-body text-[#b9bcbf] tabular-nums" role="timer" aria-live="off">{ringing ? t.calling : `00:${String(sec + (still ? 0 : 1)).padStart(2, "0")}`}</p>
          <h1 className={to === "rohan" ? "t-large mt-1" : "t-title mt-1"}>{name}</h1>
          {to === "rohan" && <p className="t-body mt-1 text-[#b9bcbf]">{t.mobile}</p>}
        </div>
        {to === "bank" && <section className="mt-8"><h2 className="t-body text-[#b9bcbf]">{t.s2Body}</h2><p className="t-title mt-2">{say}</p></section>}
        {to === "1930" && <section className="mt-6"><h2 className="t-body px-4 text-[#b9bcbf]">{t.s3Body}</h2><Facts rows={facts} className="mt-2 rounded-[26px] bg-[#252528] px-4 py-1" /></section>}
      </Scroll>
      {/* Outside the scroller, so ending the call is always on screen */}
      <div className="call-pads shrink-0 px-5">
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
