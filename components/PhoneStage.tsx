"use client";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const TILT = { x: 10, y: 18 }; // degrees back, degrees turned
const EDGE = Array.from({ length: 9 }, (_, i) => i + 1);

/**
 * An unbranded Android phone in CSS 3D. Rests tilted, turns to face you when the pointer
 * or keyboard focus is on it. The frame is removed on small screens by .stage-live in globals.css.
 */
export function PhoneStage({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"flat" | "rest">("rest");
  const [inside, setInside] = useState(false);
  const turn = useMotionValue(1); // 1 resting, 0 facing you
  const px = useSpring(0, { stiffness: 80, damping: 20 });
  const py = useSpring(0, { stiffness: 80, damping: 20 });
  const rotateX = useTransform(() => turn.get() * (TILT.x + py.get() * 3));
  const rotateY = useTransform(() => turn.get() * (TILT.y + px.get() * 3));
  const glass = useTransform(turn, [0, 1], [0.15, 1]);

  useEffect(() => {
    const m = matchMedia("(min-width: 1024px)");
    const set = () => setMode(m.matches && !reduce ? "rest" : "flat");
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, [reduce]);

  useEffect(() => {
    const to = inside || mode === "flat" ? 0 : 1;
    if (mode === "flat") { turn.set(0); return; }
    const c = animate(turn, to, { duration: 0.4, ease: [0.2, 0, 0, 1] });
    return () => c.stop();
  }, [inside, mode, turn]);

  useEffect(() => {
    if (mode === "flat") return;
    const move = (e: globalThis.PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      px.set(clamp((e.clientX - (r.left + r.width / 2)) / innerWidth) * 1);
      py.set(clamp(((r.top + r.height / 2) - e.clientY) / innerHeight));
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [mode, px, py]);

  return (
    <div className="stage-pad">
      <div className="fit">
        <div ref={box} className="persp relative" style={{ perspective: 1800 }}
          onPointerEnter={() => setInside(true)} onPointerLeave={() => setInside(false)}
          onFocus={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) setInside(true); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover")) setInside(false); }}>
          <div className="cast" aria-hidden="true" />
          <div className="contact" aria-hidden="true" />
          <motion.div className="device" style={{ rotateX, rotateY }}>
            {EDGE.map((i) => (
              <div key={i} aria-hidden="true" className="device-edge" style={{ transform: `translateZ(${-i * 1.1}px)`, background: i === 1 || i === 9 ? "#8d877d" : i < 4 ? "#59554e" : "#6f6a62" }} />
            ))}
            <div aria-hidden="true" className="device-key" style={{ top: 168, height: 92, transform: "translateZ(-5px)" }} />
            <div aria-hidden="true" className="device-key" style={{ top: 286, height: 56, transform: "translateZ(-5px)" }} />
            <div className="device-face">
              {children}
              <span aria-hidden="true" className="camera" />
              <motion.div aria-hidden="true" className="device-glass" style={{ opacity: glass }} />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
