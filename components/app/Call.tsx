"use client";
/* The phone call, simulated. Nothing is ever dialled. */
import { useEffect, useState } from "react";
import { fileName, FILE_BASE } from "@/data/cast";
import { useEnv } from "@/lib/proto";
import type { GlyphName } from "./ios";
import { Glyph } from "./ios";
import { Facts, Page, Scroll, Tap } from "./ui";

export function useFacts(): [string, string][] {
  const { t, sc } = useEnv();
  return sc.who === "rohan"
    ? [[t.factBank, t.factBankV], [t.factInstalled, t.factInstalledV], [t.factAppName, FILE_BASE], [t.factFrom, t.factFromUnknown]]
    : [[t.factBank, t.factBankV], [t.factOpened, t.factOpenedV], [t.factName, fileName(sc.file)], [t.factFrom, t.factFromV]];
}

export function CallScreen({ to }: { to: "rohan" | "bank" | "1930" }) {
  const { t, sc, go, still, toast } = useEnv();
  const facts = useFacts();
  const fails = to === "rohan" ? sc.call === "missed" : sc.help === "fail";
  const [sec, setSec] = useState(still ? 12 : -2);
  const name = to === "rohan" ? t.rohan : to === "bank" ? t.bank : t.helpline;

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [still]);
  const next = () => {
    if (to === "rohan") go(fails ? "b-missed" : "b4");
    else if (to === "bank") go(fails ? "c-nobank" : "c2", { help: "ok" });
    else go(fails ? "c-no1930" : sc.who === "rohan" && sc.entry === "d4" ? "c2c" : "c2b", { help: "ok" });
  };
  useEffect(() => { if (fails && sec >= 1) next(); }); // rings out
  const ringing = sec < 0 || fails;
  const pads: [GlyphName, string, (() => void) | null][] = [
    ["speaker", t.speaker, null], ["video", t.videoCall, null], ["muted", t.mute, null],
    ["addPerson", t.addCall, null], ["end", t.endCall, next], ["keypad", t.keypad, null],
  ];

  return (
    <Page className="bg-[#161618]">
      <Scroll>
        <div className="flex min-h-full flex-col px-6">
          <div className="pt-7 text-center">
            <p className="t-body text-[#b9bcbf] tabular-nums" role="timer" aria-live="off">{ringing ? t.calling : `00:${String(sec + (still ? 0 : 1)).padStart(2, "0")}`}</p>
            <h1 className={to === "rohan" ? "t-large mt-1" : "t-title mt-1"}>{name}</h1>
            {to === "rohan" && <p className="t-body mt-1 text-[#b9bcbf]">{t.mobile}</p>}
          </div>
          {to !== "rohan" && (
            <section className="mt-6 rounded-[26px] bg-[#252528] p-4"><h2 className="t-body med mb-3">{t.s3Body}</h2><Facts rows={facts} /></section>
          )}
          <div className="mt-auto pt-8">
            <ul className="mx-auto grid max-w-[310px] grid-cols-3 gap-x-3 gap-y-5">
              {pads.map(([icon, label, act]) => (
                <li key={icon} className="flex min-w-0 justify-center">
                  <Tap onClick={act ?? (() => toast(t.notInDemo))} className="flex min-w-0 max-w-full flex-col items-center gap-[7px] text-center">
                    <span className={`grid size-[74px] place-items-center rounded-full ${act ? "bg-[#e5352b]" : "bg-[#38383b]"}`}><Glyph name={icon} size={act ? 38 : 32} /></span>
                    <span className="t-meta max-w-full">{label}</span>
                  </Tap>
                </li>
              ))}
            </ul>
            <p className="t-meta pt-7 pb-3 text-center text-[#b9bcbf]">{t.simulated}</p>
          </div>
        </div>
      </Scroll>
    </Page>
  );
}
