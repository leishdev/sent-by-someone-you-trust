/** SPACE FOR LEISHEMBA: how many people you interviewed. While this is null the site gives no number. Don't guess it. */
export const INTERVIEWED: number | null = null;
export const SAMPLE = INTERVIEWED ? `interviews with ${INTERVIEWED} people aged 40 to 50+` : "interviews with people aged 40 to 50+";

/** What people said, and what it changed */
export const FINDINGS: [string, string][] = [
  ["\u201cSending by a family member so we tend to open it right away.\u201d (survey)", "The file type comes before the name"],
  ["Older people I interviewed go to scam awareness talks, and some still open files without checking.", "The help appears at the tap, not in a campaign"],
  ["1 of 16 people would call 1930 first.", "The first-hour steps put it in order, with the words to say"],
];
