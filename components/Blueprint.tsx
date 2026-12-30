"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import { Segments } from "@/components/Controls";
import { Glyph } from "@/components/app/ios";
import { COLUMNS, EVIDENCE, LANES, LAST_LINE, LINES, type Cell, type Kind, type Mode } from "@/data/blueprint";

const LOOK: Record<Kind, string> = { plain: "outline-1 -outline-offset-1 outline-line", fail: "bg-stop-bg text-stop", new: "bg-go-bg text-go" };
const LEGEND: Record<Mode, [Kind, string][]> = {
  today: [["fail", "Where it breaks"], ["plain", "What happens"]],
  concept: [["new", "The four ideas that matter most"], ["plain", "Everything around them"]],
};
const lane = "sticky left-0 z-10 bg-paper pr-3";

function CellBox({ c }: { c: Cell | null }) {
  if (!c) return <td className="p-0.5" />;
  const kind = c.kind ?? "plain";
  const cls = `flex h-full min-h-[72px] flex-col justify-between gap-1 rounded-[10px] p-3 text-pretty text-[13px] leading-[18px] ${LOOK[kind]}`;
  return (
    <td className="h-px p-0.5 align-top">
      {c.href
        ? <Link prefetch={false} href={c.href} className={`group ${cls}`}><span>{c.text}</span><Glyph name="chevron" size={13} className="self-end transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:hover)]:opacity-0" /></Link>
        : <div className={cls}>{c.text}</div>}
    </td>
  );
}

function Line({ label }: { label: string }) {
  return (
    <tr><th colSpan={COLUMNS.length + 1} scope="rowgroup" className="py-3 text-left">
      <span className="sticky left-0 inline-block bg-paper pr-3 text-[13px] font-normal text-ink-2">{label}</span>
      <span aria-hidden="true" className="-mt-2 block border-t border-dashed border-ink-2" style={{ marginLeft: 200 }} />
    </th></tr>
  );
}

export function Blueprint() {
  const [mode, setMode] = useState<Mode>("today");
  const [moved, setMoved] = useState(false);
  return (
    <div>
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="w-full max-w-[360px]"><Segments hideLabel label="Blueprint version" value={mode} options={[{ id: "today", label: "Today" }, { id: "concept", label: "With the concept" }]} onChange={setMode} /></div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {LEGEND[mode].map(([k, l]) => <li key={k} className="flex items-center gap-2"><span className={`size-4 rounded ${LOOK[k]} `} />{l}</li>)}
        </ul>
      </div>
      <p aria-hidden={moved} className={`mt-4 flex items-center gap-1 text-sm text-ink-2 transition-opacity xl:hidden ${moved ? "opacity-0" : ""}`}>Scroll sideways to follow the evening<Glyph name="arrow" size={16} /></p>
      <div className="mt-4 -mr-6 overflow-x-auto pr-6 sm:-mr-10 sm:pr-10 xl:mr-0 xl:overflow-visible xl:pr-0" onScroll={(e) => { if (e.currentTarget.scrollLeft > 24) setMoved(true); }} tabIndex={0} role="region" aria-label={`Service blueprint, ${mode === "today" ? "today" : "with the concept"}`}>
        <table className="w-full min-w-[1100px] table-fixed border-collapse max-xl:w-[1240px]">
          <caption className="sr-only">Lanes are people and systems. Columns are the moments of one evening.</caption>
          <colgroup><col className="w-[92px] sm:w-[112px]" />{COLUMNS.map((c) => <col key={c} />)}</colgroup>
          <thead>
            <tr><td className={lane} />{COLUMNS.map((c) => <th key={c} scope="col" className="px-1.5 pb-3 text-left align-bottom text-sm leading-[18px] font-medium">{c}</th>)}</tr>
          </thead>
          <tbody>
            {LANES.map((l) => (
              <Fragment key={l.name}>
                {LINES[l.name] && <Line label={LINES[l.name]} />}
                <tr>
                  <th scope="row" className={`${lane} py-3 text-left align-top text-sm leading-[18px] font-medium`}>{l.name}{l.note && <span className="mt-0.5 block text-[13px] font-normal text-ink-2">{l.note}</span>}</th>
                  {l.cells[mode].map((c, i) => <CellBox key={i} c={c} />)}
                </tr>
              </Fragment>
            ))}
            <Line label={LAST_LINE} />
            <tr>
              <th scope="row" className={`${lane} py-2 text-left align-top text-sm leading-[18px] font-medium`}>What the research found</th>
              {EVIDENCE.map((e, i) => <td key={i} className="px-1.5 py-2 align-top text-[13px] leading-[18px] text-balance">{e}</td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex max-w-[70ch] flex-col gap-2 text-sm text-ink-2">{mode === "concept" && <p>The check runs on the phone. WhatsApp&apos;s servers can&apos;t read the file.</p>}<p>From 16 survey responses, mostly people aged 18 to 24, and interviews with people aged 40 to 50+.</p></div>
    </div>
  );
}
