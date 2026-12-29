"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { DEFAULTS, FILES, FLOWS, STEPS, TOGGLES, flowOf, type FlowId, type Scenario } from "@/data/flows";
import { LANGS, setPrefs, usePrefs, type Go } from "@/lib/proto";

export function Segments<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label}>
      {!hideLabel && <p aria-hidden="true" className="mb-2 text-sm font-medium">{label}</p>}
      <div className="flex rounded-xl bg-ink/7 p-1">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}
            className={`min-h-10 flex-1 rounded-lg px-2 text-sm transition-colors ${o.id === value ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgb(29_27_24/0.16)]" : "text-ink-2 hover:text-ink"}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

export function DisplayControls() {
  const p = usePrefs();
  return (
    <div className="flex flex-col gap-4">
      <Segments label="Language" value={p.lang} options={LANGS} onChange={(lang) => setPrefs({ lang })} />
      <Segments label="Appearance" value={p.theme} options={[{ id: "light", label: "Light" }, { id: "dark", label: "Dark" }]} onChange={(theme) => setPrefs({ theme })} />
      <Segments label="Text size" value={p.size} options={[{ id: "100", label: "100%" }, { id: "130", label: "130%" }]} onChange={(size) => setPrefs({ size })} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-t border-line py-5"><h2 className="mb-3 text-sm font-medium">{title}</h2>{children}</section>;
}

export function Controls({ step, sc, go, onPick }: { step: string; sc: Scenario; go: Go; onPick?: () => void }) {
  const flow = flowOf(step);
  const steps = Object.entries(STEPS).filter(([, s]) => s.flow === flow);
  const main = steps.filter(([, s]) => !s.side);
  const side = steps.filter(([, s]) => s.side);
  const pick: Go = (s, patch) => { go(s, patch); onPick?.(); };
  const Row = ([id, s]: (typeof steps)[number]) => (
    <li key={id}>
      <button type="button" aria-current={id === step ? "step" : undefined} onClick={() => pick(id)}
        className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm ${id === step ? "bg-ink text-paper" : "hover:bg-ink/5"}`}>
        {s.tag && <span className="w-8 shrink-0 tabular-nums">{s.tag}</span>}<span>{s.title}</span>
      </button>
    </li>
  );
  const toggles = TOGGLES.filter((x) => x.flow === flow);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 pb-4">
        <p className="text-lg font-medium">Prototype</p>
        <button type="button" onClick={() => pick(FLOWS[flow].start, { ...DEFAULTS })} className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-ink/5"><Icon name="restart_alt" size={18} />Restart</button>
      </div>
      <Segments label="Flow" hideLabel value={flow} options={(Object.keys(FLOWS) as FlowId[]).map((f) => ({ id: f, label: f.toUpperCase() }))} onChange={(f) => pick(FLOWS[f].start, { ...DEFAULTS })} />
      <p className="mt-3 mb-5 text-sm"><span className="font-medium">{FLOWS[flow].name}.</span> <span className="text-ink-2">{FLOWS[flow].line}</span></p>

      {(step === "b6" || step === "b7") && (
        <button type="button" onClick={() => pick("d0b", { ...DEFAULTS })} className="mb-5 flex min-h-11 w-full items-center justify-between rounded-lg bg-ink px-4 text-left text-sm font-medium text-paper">See the SMS on Rohan's phone<Icon name="arrow_forward" size={18} /></button>
      )}
      <Section title="Steps"><ol className="-mx-3">{main.map(Row)}</ol></Section>

      {flow === "b" && (
        <Section title="File Rohan sends">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="File Rohan sends">
            {FILES.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={sc.file === x.id} onClick={() => pick("b1", { file: x.id })}
                className={`min-h-10 rounded-lg px-3 text-sm ${sc.file === x.id ? "bg-ink text-paper" : "bg-ink/7 hover:bg-ink/12"}`}>{x.label}</button>
            ))}
          </div>
        </Section>
      )}
      {toggles.length > 0 && (
        <Section title="What if">
          <ul className="-my-1">
            {toggles.map((x) => {
              const on = sc[x.key] === x.on;
              return (
                <li key={x.key}>
                  <button type="button" role="switch" aria-checked={on} onClick={() => pick(on ? step : x.jump, { [x.key]: on ? DEFAULTS[x.key] : x.on })} className="flex min-h-11 w-full items-center justify-between gap-4 text-left text-sm">
                    {x.label}
                    <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 items-center rounded-full p-1 transition-colors ${on ? "justify-end bg-ink" : "bg-ink/50"}`}><span className="size-4 rounded-full bg-white" /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
      {side.length > 0 && <Section title="Side paths"><ul className="-mx-3">{side.map(Row)}</ul></Section>}
      <Section title="Display"><DisplayControls /></Section>
      <nav aria-label="Project" className="-mx-3 flex flex-wrap border-t border-line pt-3 text-sm font-medium">
        {[["/", "Overview"], ["/blueprint", "Blueprint"], ["/states", "All states"]].map(([h, l]) => <Link key={h} href={h} className="flex min-h-10 items-center rounded-lg px-3 hover:bg-ink/5">{l}</Link>)}
      </nav>
    </div>
  );
}
