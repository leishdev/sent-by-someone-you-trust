"use client";
import { createContext, useContext, useSyncExternalStore } from "react";
import { en, type Strings } from "@/data/strings/en";
import { hi } from "@/data/strings/hi";
import { kn } from "@/data/strings/kn";
import { DEFAULTS, type Scenario } from "@/data/flows";
import { fileName, SENT } from "@/data/files";

export type Lang = "en" | "hi" | "kn";
export interface Prefs { lang: Lang; theme: "dark"; size: "100" | "130" }
export const LANGS: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "hi", label: "हिन्दी" }, { id: "kn", label: "ಕನ್ನಡ" }];
/** Keep a number with the word after it, so "9 min" never splits, and an emoji with the word before it, so it never starts a line. */
const glue = (s: Strings) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.replace(/(\d|\{n\}) (?=\S)/g, "$1\u00a0").replace(/ (?=\p{Extended_Pictographic})/gu, "\u00a0")])) as Strings;
export const STRINGS: Record<Lang, Strings> = { en: glue(en), hi: glue(hi), kn: glue(kn) };

/* ---------- Prefs, kept in localStorage. ?lang= ?size= in the URL win. ---------- */
const BASE: Prefs = { lang: "en", theme: "dark", size: "100" };
const KEY = "sbsyt-prefs";
let prefs: Prefs | null = null;
const subs = new Set<() => void>();
function read(): Prefs {
  if (prefs) return prefs;
  let saved: Partial<Prefs> = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { /* storage blocked: use defaults */ }
  const q = new URLSearchParams(location.search);
  const pick = <T extends string>(k: string, ok: T[], d: T): T => {
    const v = (q.get(k) ?? (saved as Record<string, string>)[k]) as T;
    return ok.includes(v) ? v : d;
  };
  prefs = { lang: pick("lang", ["en", "hi", "kn"], "en"), theme: "dark", size: pick("size", ["100", "130"], "100") };
  return prefs;
}
export function setPrefs(p: Partial<Prefs>) {
  prefs = { ...read(), ...p };
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* fine without storage */ }
  subs.forEach((f) => f());
}
export const usePrefs = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read, () => BASE);

export function scenarioFromQuery(search: string): Scenario {
  const q = new URLSearchParams(search);
  const out = { ...DEFAULTS } as Record<string, string>;
  for (const k of Object.keys(DEFAULTS)) { const v = q.get(k); if (v) out[k] = v; }
  if (!(out.file in SENT)) out.file = "apk";
  return out as unknown as Scenario;
}

/* ---------- What every app screen can read and do ---------- */
export type Go = (step: string, patch?: Partial<Scenario>) => void;
export interface Env extends Prefs {
  step: string; sc: Scenario; still: boolean; go: Go; toast: (m: string) => void; t: Strings;
  f: (k: keyof Strings, n?: number | string) => string;
}
export const EnvCtx = createContext<Env | null>(null);
export const useEnv = () => useContext(EnvCtx)!;
export const makeF = (t: Strings, sc: Scenario) => (k: keyof Strings, n: number | string = "") =>
  t[k].replace("{n}", String(n)).replace("{file}", fileName(sc.file));
