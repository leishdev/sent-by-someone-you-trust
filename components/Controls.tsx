"use client";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Glyph } from "@/components/app/ios";
import { DEFAULTS, FILES, FLOWS, STEPS, TOGGLES, flowOf, type FlowId, type Scenario } from "@/data/flows";
import { LANGS, setPrefs, usePrefs, type Go } from "@/lib/proto";

export function Segments<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label}>
      {!hideLabel && <p aria-hidden="true" className="mb-2 text-sm text-ink-2">{label}</p>}
      <div className="flex rounded-[12px] bg-ink/7 p-1">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}
            className={`min-h-10 flex-1 rounded-[8px] px-2 text-sm text-ink ${o.id === value ? "bg-white font-medium" : ""}`}>{o.label}</button>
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

/** One quiet row that opens in place */
function More({ title, children, start = false }: { title: string; children: ReactNode; start?: boolean }) {
  const [open, setOpen] = useState(start);
  const id = useId();
  return (
    <section className="border-t border-line">
      <h2><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-12 w-full items-center justify-between text-left text-[15px] font-medium">
        {title}<Glyph name="chevron" size={15} className={`text-ink-2 transition-transform duration-200 ${open ? "rotate-90" : ""}`} />
      </button></h2>
      <div id={id} hidden={!open} className="pb-5">{children}</div>
    </section>
  );
}
const Sub = ({ children }: { children: ReactNode }) => <h3 className="mt-4 mb-1 text-sm text-ink-2 first:mt-0">{children}</h3>;
/** A plain text row. The chosen one is ink and has a tick, the rest are grey. */
function Row({ on, children, ...p }: { on: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...p} className={`flex min-h-9 w-full items-center gap-3 text-left text-[15px] leading-5 hover:text-ink ${on ? "font-medium text-ink" : "text-ink-2"}`}>
      <span className="flex-1">{children}</span>{on && <Glyph name="check" size={15} />}
    </button>
  );
}

export function Controls({ step, sc, go, onPick }: { step: string; sc: Scenario; go: Go; onPick?: () => void }) {
  const flow = flowOf(step);
  const steps = Object.entries(STEPS).filter(([, s]) => s.flow === flow);
  const pick: Go = (s, patch) => { go(s, patch); onPick?.(); };
  const toggles = TOGGLES.filter((x) => x.flow === flow);
  const side = steps.filter(([, s]) => s.side);
  return (
    <div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="text-sm text-ink-2">Flow</h2>
        <button type="button" onClick={() => pick(FLOWS[flow].start, { ...DEFAULTS })} className="-mr-1 flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium"><Glyph name="restart" size={16} />Restart</button>
      </div>
      <div role="radiogroup" aria-label="Flow" className="pb-4">
        {(Object.keys(FLOWS) as FlowId[]).map((f) => <Row key={f} role="radio" aria-checked={f === flow} on={f === flow} onClick={() => pick(FLOWS[f].start, { ...DEFAULTS })}>{FLOWS[f].name}</Row>)}
      </div>
      <section className="border-t border-line pt-4 pb-4">
        <h2 className="mb-1 text-sm text-ink-2">Step</h2>
        <ol>{steps.filter(([, s]) => !s.side).map(([id, s]) => <li key={id}><Row on={id === step} aria-current={id === step ? "step" : undefined} onClick={() => pick(id)}>{s.title}</Row></li>)}</ol>
      </section>

      {side.length > 0 && (
        <More title="Scenarios">
          {flow === "b" && <>
            <Sub>File Rohan sends</Sub>
            <div role="radiogroup" aria-label="File Rohan sends">
              {FILES.map((x) => <Row key={x.id} role="radio" aria-checked={sc.file === x.id} on={sc.file === x.id} onClick={() => pick("b1", { file: x.id })}>{x.label}</Row>)}
            </div>
          </>}
          <Sub>What if</Sub>
          <ul>
            {toggles.map((x) => {
              const on = sc[x.key] === x.on;
              return (
                <li key={x.key}>
                  <button type="button" role="switch" aria-checked={on} onClick={() => pick(on ? step : x.jump, { [x.key]: on ? DEFAULTS[x.key] : x.on })} className="flex min-h-10 w-full items-center justify-between gap-4 text-left text-[15px] leading-5">
                    {x.label}
                    <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 items-center rounded-full p-[3px] transition-colors ${on ? "bg-ink" : "bg-ink/45"}`}><span className={`size-[18px] rounded-full bg-white transition-transform duration-200 ${on ? "translate-x-4" : ""}`} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Sub>Side screens</Sub>
          <ul>{side.map(([id, s]) => <li key={id}><Row on={id === step} aria-current={id === step ? "step" : undefined} onClick={() => pick(id)}>{s.title}</Row></li>)}</ul>
        </More>
      )}
      <More title="Language and text size"><DisplayControls /></More>
      {onPick && (
        <nav aria-label="Project" className="flex flex-col border-t border-line py-2 text-[15px] font-medium">
          {[["/", "Back to overview"], ["/blueprint", "Service blueprint"], ["/states", "All screens"]].map(([h, l]) => <Link key={h} href={h} className="flex min-h-11 items-center underline-offset-4 hover:underline">{l}</Link>)}
        </nav>
      )}
    </div>
  );
}
