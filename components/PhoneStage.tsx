import type { ReactNode } from "react";
/**
 * iPhone 17 seen straight on, in CSS. It never tilts or follows the pointer: the depth comes from the
 * metal edge, the bezel and the shadow. On small screens .stage-live in globals.css removes the frame.
 */
export function PhoneStage({ children }: { children: ReactNode }) {
  return (
    <div className="fit">
      <div className="device">
        <div aria-hidden="true" className="shadow-wide" />
        <div aria-hidden="true" className="shadow-contact" />
        {["action", "up", "down", "side", "shutter"].map((k) => <span key={k} aria-hidden="true" className={`key key-${k}`} />)}
        <div aria-hidden="true" className="metal" />
        <div aria-hidden="true" className="antenna" />
        <div aria-hidden="true" className="bezel" />
        <span aria-hidden="true" className="speaker" />
        <div className="glass">{children}<span aria-hidden="true" className="island" /></div>
      </div>
    </div>
  );
}
