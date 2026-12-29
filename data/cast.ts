// Fictional cast. No real people, numbers or banks.
export const FILE_BASE = "Wedding Invitation";
export type FileKind = "apk" | "zip" | "rar" | "iso" | "safe";
export const fileName = (k: FileKind) => `${FILE_BASE}.${k === "safe" ? "pdf" : k}`;
export const SIZE: Record<FileKind, string> = { apk: "12 MB", zip: "11 MB", rar: "11 MB", iso: "14 MB", safe: "480 kB" };
export const FAMILY = "Family ❤️";
export const FAMILY_COUNT = 24;
export const CHAT_COUNT = 38;

/** Clock shown in the status bar, by step. Everything happens on one evening. */
export const TIMES = {
  arrives: "8:02 pm",
  installed: "7:55 pm",
  sent: "8:02 pm",
  opened: "8:14 pm",
  done: ["8:16 pm", "8:21 pm", "8:28 pm", "8:31 pm", "8:37 pm"],
};

/** Rohan's 38 chats: Papa, Mummy, the family group and 35 others. */
export const ROHAN_CHATS: string[] = [
  "Papa", "Mummy", FAMILY, "Neha", "Aditi", "Vikram", "Hostel Block C", "Sneha", "Arjun", "Design team",
  "Kabir", "Meera", "Football Sunday", "Nikhil", "Tara", "Ishaan", "Landlord", "Pooja", "Rahul G", "College batch",
  "Dev", "Ananya", "Farhan", "Lunch group", "Maya", "Siddharth", "Zoya", "Trek plan", "Harsh", "Kavya",
  "Manoj uncle", "Leela aunty", "Yash", "Ritu", "Flatmates", "Imran", "Divya", "Joel",
];
