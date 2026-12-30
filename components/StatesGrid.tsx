"use client";
import { MotionConfig } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { DisplayControls } from "@/components/Controls";
import { DEFAULTS, STATE_GROUPS, stepHref, type StateCard } from "@/data/flows";
import { usePrefs } from "@/lib/proto";

/** Live screens, frozen. Each one mounts only when it is near the viewport. */
function Card({ card }: { card: StateCard }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const prefs = usePrefs();
  const sc = useMemo(() => ({ ...DEFAULTS, ...card.sc }), [card.sc]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "300px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <Link prefetch={false} href={stepHref(card.step, card.sc)} className="group block w-[150px] min-[400px]:w-[180px]">
      <div ref={ref} aria-hidden="true" inert className="h-[326px] w-[150px] overflow-hidden rounded-[18px] bg-line ring-1 ring-ink/15 group-hover:ring-2 group-hover:ring-ink min-[400px]:h-[391px] min-[400px]:w-[180px] min-[400px]:rounded-[22px]">
        <div className="h-[874px] w-[402px] origin-top-left scale-[0.37313] min-[400px]:scale-[0.44776]">{near && <AppScreen step={card.step} sc={sc} still {...prefs} />}</div>
      </div>
      <p className="mt-3 text-sm leading-[19px] font-medium">{card.label}</p>
      {card.edge && <p className="mt-0.5 text-sm text-ink-2">Edge state {card.edge}</p>}
    </Link>
  );
}

export function StatesGrid() {
  return (
    <MotionConfig reducedMotion="always">
      <div className="max-w-[400px]"><DisplayControls /></div>
      {STATE_GROUPS.map((g) => (
        <section key={g.title} className="mt-16">
          <h2 className="border-t border-line pt-5 text-2xl font-semibold tracking-[-0.02em]">{g.title}</h2>
          <ul className="mt-6 grid grid-cols-[repeat(auto-fill,150px)] justify-between gap-x-4 gap-y-10 min-[400px]:grid-cols-[repeat(auto-fill,180px)] sm:justify-start sm:gap-x-8">
            {g.cards.map((c, i) => <li key={i}><Card card={c} /></li>)}
          </ul>
        </section>
      ))}
    </MotionConfig>
  );
}
