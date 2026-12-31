"use client";
import { AnimatePresence } from "framer-motion";
import { useEnv } from "@/lib/proto";
import { Glyph } from "./ios";
import { Alert, AlertBtn, Group, Page, Scrim, Scroll, Tap, TopBar } from "./ui";

const Chevron = () => <Glyph name="chevron" size={16} className="text-[#77777b]" />;
export function PrivacyScreen() {
  const { t, sc, step, go, toast } = useEnv();
  const ask = step === "c-off";
  const on = sc.check === "on";
  const rows = [[t.lastSeen, t.myContacts], [t.profilePhoto, t.myContacts], [t.readReceipts, t.on], [t.appLock, t.off]];
  const row = "flex min-h-[54px] w-full flex-wrap items-center gap-x-3 px-4 py-4 text-left";
  return (
    <div className="relative h-full">
      <div className="h-full" inert={ask}>
        <Page>
          <TopBar title={t.privacy} onBack={() => go("b1")} />
          <Scroll className="px-4">
            <Group className="plain-rows mt-3">
              {rows.map(([a, b]) => (
                <Tap key={a} onClick={() => toast(t.notInDemo)} className={row}><span className="t-body flex-1">{a}</span><span className="t-body flex items-center gap-2 text-text-2">{b}<Chevron /></span></Tap>
              ))}
            </Group>
            <Group className="mt-8">
              <button type="button" role="switch" aria-checked={on} onClick={() => (on ? go("c-off") : go("c0", { check: "on" }))} className={`press ${row} flex-nowrap!`}>
                <span className="t-body flex-1">{t.checkRisky}</span>
                <span aria-hidden="true" className={`flex h-[31px] w-[51px] shrink-0 rounded-full p-0.5 transition-colors duration-200 ${on ? "bg-brand" : "bg-[#6a6a6e]"}`}><span className={`size-[27px] rounded-full bg-white transition-transform duration-200 ${on ? "translate-x-5" : ""}`} /></span>
              </button>
            </Group>
            <p className="t-sub mt-2 px-4 text-text-2">{t.checkRiskySub}</p>
            <Group className="mt-8 mb-6">
              <Tap onClick={() => go("c-internet")} className={row}><span className="min-w-0 flex-1"><span className="t-body block text-danger">{t.iOpened}</span><span className="t-sub block text-text-2">{t.iOpenedSub}</span></span><Chevron /></Tap>
            </Group>
          </Scroll>
        </Page>
      </div>
      <AnimatePresence>
        {ask && <Scrim key="s" onClick={() => go("c0")} />}
        {ask && (
          <Alert key="a" title={t.offAskTitle} onClose={() => go("c0")} actions={<><AlertBtn onClick={() => go("c0")}>{t.keepOn}</AlertBtn><AlertBtn danger onClick={() => go("c0", { check: "off" })}>{t.turnOff}</AlertBtn></>}>
            <p className="t-body">{t.offAskBody}</p>
          </Alert>
        )}
      </AnimatePresence>
    </div>
  );
}
