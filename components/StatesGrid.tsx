"use client";
import { MotionConfig } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { DEFAULTS, FLOWS, STATE_GROUPS, STEPS, stepHref, type StateCard } from "@/data/flows";
import { usePrefs } from "@/lib/proto";

/** One screen per frame, so a page full of them never holds up a tap */
const queue: (() => void)[] = [];
const work = () => { queue.shift()?.(); if (queue.length) setTimeout(work, 16); };
const later = (f: () => void) => { queue.push(f); if (queue.length === 1) setTimeout(work, 16); };

/** Live screens, frozen. Each one mounts only when it is near the viewport. The first ones are in the HTML. */
function Card({ card, first }: { card: StateCard; first: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(first);
  const prefs = usePrefs();
  const sc = useMemo(() => ({ ...DEFAULTS, ...card.sc }), [card.sc]);
  useEffect(() => {
    if (first) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { later(() => setNear(true)); io.disconnect(); } }, { rootMargin: "120px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [first]);
  return (
    <Link prefetch={false} href={stepHref(card.step, card.sc)} className="group block w-[150px] min-[600px]:w-[160px]">
      <div ref={ref} aria-hidden="true" inert className="thumb h-[326px] w-[150px] overflow-hidden rounded-[18px] bg-black group-hover:outline-2 group-hover:outline-offset-2 group-hover:outline-ink min-[600px]:h-[348px] min-[600px]:w-[160px]">
        <div className="h-[874px] w-[402px] origin-top-left scale-[0.37313] min-[600px]:scale-[0.39801]">{near && <AppScreen step={card.step} sc={sc} still {...prefs} />}</div>
      </div>
      <p className="mt-3 text-[15px] leading-5">{card.label ?? STEPS[card.step].title}</p>
    </Link>
  );
}

export function StatesGrid() {
  return (
    <MotionConfig reducedMotion="always">
      {STATE_GROUPS.map((g) => (
        <section key={g.flow} className="mt-16">
          <h2 className="border-t border-line pt-6 text-[22px] leading-7 font-semibold tracking-[-0.02em]">{FLOWS[g.flow].name}</h2>
          <p className="mt-1 text-[17px] leading-6 text-ink-2">{FLOWS[g.flow].line}</p>
          <ul className="mt-8 grid grid-cols-[repeat(auto-fill,150px)] justify-between gap-x-4 gap-y-12 min-[600px]:grid-cols-[repeat(auto-fill,160px)] min-[600px]:justify-start min-[600px]:gap-x-8">
            {g.cards.map((c, i) => <li key={i}><Card card={c} first={g.flow === "a"} /></li>)}
          </ul>
        </section>
      ))}
    </MotionConfig>
  );
}
