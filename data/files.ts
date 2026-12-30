import type { Strings } from "./strings/en";

/** Seconds to wait before an unconfirmed risky file opens. Try 0, 5 or 10. With 0 it opens at once. */
export const WAIT_SECONDS: number = 5;

/** What the phone does with each group of files. The one list that labels, sheets and waits come from. */
export type Group = "app" | "script" | "disguised" | "archive" | "pdfcode" | "plain";
export interface Treatment { ext: string[]; label?: keyof Strings; risk?: keyof Strings; sheet: boolean; wait: boolean }
export const TREATMENT: Record<Group, Treatment> = {
  app: { ext: ["apk", "apks", "xapk", "exe", "msi"], label: "chipApp", risk: "canTakeOver", sheet: true, wait: true },
  script: { ext: ["vbs", "js", "bat", "cmd", "ps1"], label: "chipScript", risk: "canTakeOverPc", sheet: true, wait: true },
  /** `Invitation.pdf.apk`, or content that doesn't match the extension */
  disguised: { ext: ["pdf.apk"], label: "chipDisguised", risk: "canTakeOver", sheet: true, wait: true },
  archive: { ext: ["zip", "rar", "7z", "iso", "img", "vhd"], label: "chipArchive", sheet: true, wait: false },
  /** A PDF with scripts or embedded files. Labelled, and that is all. */
  pdfcode: { ext: ["pdf"], label: "chipPdfCode", sheet: false, wait: false },
  plain: { ext: ["jpg", "png", "mp4", "pdf"], sheet: false, wait: false },
};

/** The files Rohan's account can send in the prototype. Made up, like everyone in it. */
export type FileKind = "apk" | "challan" | "exe" | "vbs" | "disguised" | "zip" | "iso" | "pdfcode" | "safe";
export interface SentFile { group: Group; name: string; size: string; badge: string; invite: keyof Strings; title?: keyof Strings; body?: keyof Strings; pick: string; risk?: keyof Strings }
export const SENT: Record<FileKind, SentFile> = {
  apk: { group: "app", name: "Wedding Invitation.apk", size: "12 MB · APK", badge: "APP", invite: "invite", title: "b2Title", body: "b2Body", pick: "Wedding invitation app" },
  challan: { group: "app", name: "Traffic Challan.apk", size: "9 MB · APK", badge: "APP", invite: "inviteChallan", title: "b2TitleApp", body: "b2BodyApp", pick: "Traffic challan app" },
  exe: { group: "app", name: "Wedding Album.exe", size: "38 MB · EXE", badge: "EXE", risk: "canTakeOverPc", invite: "inviteAlbum", title: "b2TitleApp", body: "b2BodyPc", pick: "Installer for a computer" },
  vbs: { group: "script", name: "Guest List.vbs", size: "6 kB · VBS", badge: "VBS", invite: "inviteList", title: "b2TitleScript", body: "b2BodyPc", pick: "Script" },
  disguised: { group: "disguised", name: "Wedding Invitation.pdf.apk", size: "12 MB · APK", badge: "APP", invite: "invite", title: "b2TitleDisguised", body: "b2BodyApp", pick: "App named like a PDF" },
  zip: { group: "archive", name: "Statement of Account.zip", size: "11 MB · ZIP", badge: "ZIP", invite: "inviteStatement", title: "b2TitleArchive", body: "b2BodyArchive", pick: "ZIP archive" },
  iso: { group: "archive", name: "Statement of Account.iso", size: "14 MB · ISO", badge: "ISO", invite: "inviteStatement", title: "b2TitleArchive", body: "b2BodyArchive", pick: "Disk image" },
  pdfcode: { group: "pdfcode", name: "Statement of Account.pdf", size: "210 kB · PDF", badge: "PDF", invite: "inviteStatement", pick: "PDF with extra code" },
  safe: { group: "plain", name: "Wedding Invitation.pdf", size: "480 kB · PDF", badge: "PDF", invite: "invite", pick: "Ordinary photo, PDF and video" },
};
export const treat = (k: FileKind) => TREATMENT[SENT[k].group];
export const fileName = (k: FileKind) => SENT[k].name;
