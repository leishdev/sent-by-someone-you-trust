"use client";
/* Generic Android system surfaces: phone call, installer, app info. Unbranded. */
import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { fileName, FILE_BASE } from "@/data/cast";
import type { IconName } from "@/lib/icons";
import { useEnv } from "@/lib/proto";
import { Alert, AlertBtn, Avatar, Facts, IconBtn, Page, Scrim, Scroll, Switch, Tap } from "./ui";

/* ---------- In-call ---------- */
export function useFacts(): [string, string][] {
  const { t, sc } = useEnv();
  return sc.who === "rohan"
    ? [[t.factBank, t.factBankV], [t.factInstalled, t.factInstalledV], [t.factAppName, FILE_BASE], [t.factFrom, t.factFromUnknown]]
    : [[t.factBank, t.factBankV], [t.factOpened, t.factOpenedV], [t.factName, fileName(sc.file)], [t.factFrom, t.factFromV]];
}

export function CallScreen({ to }: { to: "rohan" | "bank" | "1930" }) {
  const { t, sc, go, still } = useEnv();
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
  const pads: [IconName, string][] = [["mic_off", t.mute], ["dialpad", t.keypad], ["volume_up", t.speaker], ["add_call", t.addCall], ["pause", t.hold], ["bluetooth", t.bluetooth]];

  return (
    <Page className="bg-bg-2">
      <Scroll>
        <div className="flex min-h-full flex-col px-6">
          <div className="flex flex-col items-center pt-8 text-center">
            {to === "rohan" && <Avatar size={96} tone="bg-bg" />}
            <h1 className="t-title mt-4">{name}</h1>
            {to === "rohan" && <p className="t-body mt-1">{t.mobile}</p>}
            <p className="t-body mt-1 tabular-nums" role="timer" aria-live="off">{ringing ? t.calling : `00:${String(sec + (still ? 0 : 1)).padStart(2, "0")}`}</p>
          </div>
          {to !== "rohan" && (
            <section className="mt-6 rounded-2xl bg-bg p-4">
              <h2 className="t-body med mb-3">{t.s3Body}</h2>
              <Facts rows={facts} />
            </section>
          )}
          <div className="mt-auto pt-6">
            {to === "rohan" && (
              <ul className="grid grid-cols-3 gap-x-2 gap-y-6 pb-8">
                {pads.map(([icon, label]) => (
                  <li key={label} className="flex min-w-0 flex-col items-center gap-2 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-bg"><Icon name={icon} /></span>
                    <span className="t-meta">{label}</span>
                  </li>
                ))}
              </ul>
            )}
            <Tap onClick={next} className="t-btn mx-auto flex min-h-16 items-center gap-3 rounded-[32px] bg-[#c62828] px-8 text-white">
              <Icon name="call_end" /><span>{t.endCall}</span>
            </Tap>
            <p className="t-meta py-4 text-center text-text-2">{t.simulated}</p>
          </div>
        </div>
      </Scroll>
    </Page>
  );
}

/* ---------- Install unknown apps ---------- */
export function InstallScreen() {
  const { t, sc, step, go, toast } = useEnv();
  const today = step === "a2";
  const blocked = step === "b-blocked";
  const [allow, setAllow] = useState(blocked);
  const [ask, setAsk] = useState(false);
  const back = () => go(today ? "a1" : "b1");
  const install = () => {
    setAsk(false);
    if (today) toast(t.installed);
    else if (sc.protect === "blocks") go("b-blocked");
    else { go("b1"); toast(t.installed); }
  };
  return (
    <div className="relative h-full">
      <div className="h-full" inert={ask || blocked}>
        <Page className="bg-bg-2">
          {!today && (
            <div className="flex shrink-0 items-center gap-3 bg-caution-bg py-2 pr-2 pl-4 text-caution">
              <p className="t-meta med min-w-0 flex-1">{t.reminder}</p>
              <Tap onClick={back} className="t-meta med min-h-12 shrink-0 rounded-[24px] px-3">{t.goBack}</Tap>
            </div>
          )}
          <Scroll>
            <div className="px-1 pt-2"><IconBtn icon="arrow_back" label={t.back} onClick={back} /></div>
            <h1 className="px-6 pt-8 pb-6 text-[calc(32px*var(--ts))] leading-[calc(40px*var(--ts))] text-balance break-words">{t.installTitle}</h1>
            <div className="mx-4 rounded-2xl bg-bg px-4 py-2">
              <div className="flex items-center gap-4 py-3">
                <span className="grid size-10 place-items-center rounded-full bg-divider text-text"><Icon name="forum" size={22} /></span>
                <span className="t-body">{t.chatApp}</span>
              </div>
              <Switch on={allow} label={t.allowSource} onChange={(v) => { setAllow(v); if (v) setAsk(true); }} />
            </div>
            <p className="t-body px-6 py-6">{t.allowBody}</p>
          </Scroll>
          {today && (
            <div className="shrink-0 px-6 pb-4">
              <p className="t-body med">{t.aCaption}</p>
              <Tap onClick={() => go("b1")} className="t-btn -ml-4 flex min-h-12 items-center gap-2 rounded-[24px] px-4 text-brand"><span>{t.aNext}</span><Icon name="arrow_forward" size={20} /></Tap>
            </div>
          )}
        </Page>
      </div>
      <AnimatePresence initial={false}>
        {(ask || blocked) && <Scrim key="s" />}
        {ask && !blocked && (
          <Alert key="ask" title={<AppTitle />} onClose={() => setAsk(false)} actions={<><AlertBtn onClick={() => setAsk(false)}>{t.cancel}</AlertBtn><AlertBtn onClick={install}>{t.install}</AlertBtn></>}>
            <p className="t-body mt-3">{t.installAsk}</p>
          </Alert>
        )}
        {blocked && (
          <Alert key="pp" title={<span className="flex items-center gap-3"><Icon name="shield" /><span>{t.ppTitle}</span></span>} onClose={() => go("b1")} actions={<AlertBtn onClick={() => go("b1")}>{t.ppOk}</AlertBtn>}>
            <p className="t-body med mt-3">{FILE_BASE}</p>
            <p className="t-body mt-1">{t.ppBody}</p>
          </Alert>
        )}
      </AnimatePresence>
    </div>
  );
}
function AppTitle() {
  return <span className="flex items-center gap-3"><Icon name="apps" className="text-text-2" /><span>{FILE_BASE}</span></span>;
}

/* ---------- App info, for uninstalling ---------- */
export function AppInfoScreen() {
  const { t, sc, go, toast } = useEnv();
  const [dlg, setDlg] = useState<"" | "ask" | "fail">("");
  const rows: [string, string][] = [[t.appPerms, t.appPermsV], [t.appNotif, t.on], [t.appSize, "31 MB"]];
  const ok = () => { if (sc.uninstall === "fail") setDlg("fail"); else { go("d2c"); toast(t.ds2Done); } };
  return (
    <div className="relative h-full">
      <div className="h-full" inert={!!dlg}>
        <Page className="bg-bg-2">
          <div className="flex shrink-0 items-center px-1 pt-1"><IconBtn icon="arrow_back" label={t.back} onClick={() => go("d2b")} /><h1 className="t-head">{t.appInfo}</h1></div>
          <Scroll className="px-4">
            <div className="flex flex-col items-center py-6 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-bg text-text-2"><Icon name="apps" size={36} /></span>
              <h2 className="t-title mt-3">{FILE_BASE}</h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Tap onClick={() => setDlg("ask")} className="t-meta med flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl bg-bg px-2 py-3 text-brand"><Icon name="delete" />{t.uninstall}</Tap>
              <Tap onClick={() => toast(t.notInDemo)} className="t-meta med flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl bg-bg px-2 py-3"><Icon name="block" />{t.forceStop}</Tap>
            </div>
            <dl className="mt-2 rounded-2xl bg-bg px-4 py-2">
              {rows.map(([k, v]) => <div key={k} className="py-3"><dt className="t-body">{k}</dt><dd className="t-meta text-text-2">{v}</dd></div>)}
            </dl>
          </Scroll>
        </Page>
      </div>
      <AnimatePresence>
        {dlg && <Scrim key="s" />}
        {dlg === "ask" && <Alert key="a" title={<AppTitle />} onClose={() => setDlg("")} actions={<><AlertBtn onClick={() => setDlg("")}>{t.cancel}</AlertBtn><AlertBtn onClick={ok}>{t.uninstall}</AlertBtn></>}><p className="t-body mt-3">{t.uninstallAsk}</p></Alert>}
        {dlg === "fail" && <Alert key="f" title={t.uninstallFailT} onClose={() => go("d-stuck")} actions={<AlertBtn onClick={() => go("d-stuck")}>{t.ok}</AlertBtn>} />}
      </AnimatePresence>
    </div>
  );
}
