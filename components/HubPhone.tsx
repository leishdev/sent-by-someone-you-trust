"use client";
import { MotionConfig } from "framer-motion";
import { useCallback, useState } from "react";
import { AppScreen } from "@/components/app/AppScreen";
import { PhoneStage } from "@/components/PhoneStage";
import { DEFAULTS, type Scenario } from "@/data/flows";
import { usePrefs, type Go } from "@/lib/proto";

export function HubPhone() {
  const prefs = usePrefs();
  const [s, setS] = useState<{ step: string; sc: Scenario }>({ step: "b1", sc: DEFAULTS });
  const go = useCallback<Go>((step, patch) => setS((x) => ({ step, sc: { ...x.sc, ...patch } })), []);
  return <MotionConfig reducedMotion="user"><PhoneStage><AppScreen {...s} go={go} {...prefs} /></PhoneStage></MotionConfig>;
}
