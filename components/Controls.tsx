"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { APK_NOTE, DISCLAIMER } from "@/components/Site";
import { Glyph } from "@/components/app/ios";
import { DEFAULTS, FILES, FLOWS, STEPS, TOGGLES, flowOf, settle, type FlowId, type Scenario } from "@/data/flows";
import { LANGS, setPrefs, usePrefs, type Go } from "@/lib/proto";

export function Segments<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label}>
      {!hideLabel && <p aria-hidden="true" className="mb-2 text-sm text-ink-2">{label}</p>}
      <div className="flex rounded-[12px] bg-ink/7 p-1">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}
            className={`min-h-11 flex-1 rounded-[8px] px-2 text-sm text-ink ${o.id === value ? "bg-white font-medium" : ""}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

export function DisplayControls({ row }: { row?: boolean }) {
  const p = usePrefs();
  if (row) return (
    <div className="flex w-full gap-3 lg:w-[420px]">
      <div className="min-w-0 flex-[3]"><Segments hideLabel label="Language" value={p.lang} options={LANGS} onChange={(lang) => setPrefs({ lang })} /></div>
      <div className="min-w-0 flex-[2]"><Segments hideLabel label="Text size" value={p.size} options={[{ id: "100", label: "100%" }, { id: "130", label: "130%" }]} onChange={(size) => setPrefs({ size })} /></div>
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <Segments label="Language" value={p.lang} options={LANGS} onChange={(lang) => setPrefs({ lang })} />
      <Segments label="Text size" value={p.size} options={[{ id: "100", label: "100%" }, { id: "130", label: "130%" }]} onChange={(size) => setPrefs({ size })} />
    </div>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <h3 className="mt-6 mb-1 text-sm text-ink-2 first:mt-0">{children}</h3>;
/** A plain text row. The chosen one is ink and has a tick, the rest are grey. */
function Row({ on, children, ...p }: { on: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...p} className={`flex min-h-11 w-full items-center gap-3 text-left text-[15px] leading-5 hover:text-ink lg:min-h-9 ${on ? "font-medium text-ink" : "text-ink-2"}`}>
      <span className="flex-1">{children}</span>{on && <Glyph name="check" size={15} />}
    </button>
  );
}

export function Controls({ step, sc, go, onPick }: { step: string; sc: Scenario; go: Go; onPick?: () => void }) {
  const flow = flowOf(step);
  const id = useId();
  const [tab, setTab] = useState<"steps" | "scenarios">("steps");
  const area = useRef<HTMLDivElement>(null);
  const steps = Object.entries(STEPS).filter(([k, s]) => s.flow === flow && settle(k, sc) === k);
  const main = steps.filter(([, s]) => !s.side), side = steps.filter(([, s]) => s.side);
  const pick: Go = (s, patch) => { go(s, patch); onPick?.(); };
  const toggles = TOGGLES.filter((x) => x.flow === flow);
  // Keep the current step in view, moving only this list
  useEffect(() => {
    const box = area.current, now = box?.querySelector<HTMLElement>("[aria-current=step]");
    if (!box || !now) return;
    const y = now.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (y < box.scrollTop) box.scrollTop = y; else if (y + now.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = y + now.offsetHeight - box.clientHeight;
  }, [step, tab]);
  const tabs = [["steps", "Steps"], ["scenarios", "Scenarios"]] as const;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-11 shrink-0 items-center justify-between gap-3">
        <h2 className="text-sm text-ink-2">Flow</h2>
        <button type="button" onClick={() => pick(FLOWS[flow].start, { ...DEFAULTS })} className="flex min-h-11 items-center gap-2 pl-2 text-sm font-medium"><Glyph name="restart" size={16} />Restart</button>
      </div>
      <div role="radiogroup" aria-label="Flow" className="shrink-0 pb-4">
        {(Object.keys(FLOWS) as FlowId[]).map((f) => <Row key={f} role="radio" aria-checked={f === flow} on={f === flow} onClick={() => pick(FLOWS[f].start, { ...DEFAULTS })}>{FLOWS[f].name}</Row>)}
      </div>
      <div role="tablist" aria-label="Steps or scenarios" className="flex shrink-0 rounded-[12px] bg-ink/7 p-1"
        onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const to = tab === "steps" ? "scenarios" : "steps"; setTab(to); document.getElementById(id + to)?.focus(); } }}>
        {tabs.map(([k, label]) => (
          <button key={k} id={id + k} type="button" role="tab" aria-selected={k === tab} aria-controls={id} tabIndex={k === tab ? 0 : -1} onClick={() => setTab(k)}
            className={`min-h-11 flex-1 rounded-[8px] text-sm lg:min-h-9 ${k === tab ? "bg-white font-medium" : ""}`}>{label}</button>
        ))}
      </div>
      <div ref={area} id={id} role="tabpanel" aria-labelledby={id + tab} tabIndex={0} className="thin mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6 lg:-mr-2.5 lg:pb-0">
        {tab === "steps" ? (
          <ol>{main.map(([k, s]) => <li key={k}><Row on={k === step} aria-current={k === step ? "step" : undefined} onClick={() => pick(k)}>{s.title}</Row></li>)}</ol>
        ) : (
          <>
            {flow === "b" && <>
              <Sub>File Rohan sends</Sub>
              <div role="radiogroup" aria-label="File Rohan sends">
                {FILES.map((x) => <Row key={x.id} role="radio" aria-checked={sc.file === x.id} on={sc.file === x.id} onClick={() => pick("b1", { file: x.id })}>{x.label}</Row>)}
              </div>
            </>}
            {toggles.length > 0 && <Sub>What if</Sub>}
            <ul>
              {toggles.map((x) => {
                const on = sc[x.key] === x.on;
                return (
                  <li key={x.key}>
                    <button type="button" role="switch" aria-checked={on} onClick={() => pick(on ? step : x.jump, { [x.key]: on ? DEFAULTS[x.key] : x.on })} className="flex min-h-11 w-full items-center justify-between gap-4 text-left text-[15px] leading-5 lg:min-h-9">
                      {x.label}
                      <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 items-center rounded-full p-[3px] transition-colors ${on ? "bg-ink" : "bg-ink/45"}`}><span className={`size-[18px] rounded-full bg-white transition-transform duration-200 ${on ? "translate-x-4" : ""}`} /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {side.length > 0 && <Sub>Side screens</Sub>}
            <ul>{side.map(([k, s]) => <li key={k}><Row on={k === step} aria-current={k === step ? "step" : undefined} onClick={() => pick(k)}>{s.title}</Row></li>)}</ul>
            <div className="mt-6"><DisplayControls /></div>
            <p className="mt-6 text-[13px] leading-[18px] text-ink-2">{APK_NOTE}</p>
            {onPick && <>
              <nav aria-label="Project" className="mt-6 flex flex-col border-t border-line py-2 text-[15px] font-medium">
                {[["/", "Back to overview"], ["/blueprint", "Service blueprint"], ["/states", "Screens"]].map(([h, l]) => <Link key={h} href={h} className="flex min-h-11 items-center underline-offset-4 hover:underline">{l}</Link>)}
              </nav>
              <p className="border-t border-line pt-4 text-[13px] leading-[18px] text-ink-2">{DISCLAIMER}</p>
            </>}
          </>
        )}
      </div>
    </div>
  );
}
