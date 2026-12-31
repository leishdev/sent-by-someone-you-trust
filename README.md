# Sent by someone you trust

A working prototype for a UX case study by Leishemba Kanglei. It is about what happens when a hacked relative sends a dangerous file on WhatsApp, and what the phone could do at that moment.

**Live:** https://safety-feature.vercel.app
**First flows in Figma:** https://www.figma.com/design/CN6E7ZYJO1IU2CcrNT6QIH

Unofficial concept by Leishemba Kanglei. Not affiliated with WhatsApp, Meta or Apple. It never places a call or sends a message, and it contains no app files.

## Run it
```
npm install
npm run build
npx next start -p 4391
```
`npm run dev` works too. Tests: `npx playwright install chromium webkit`, then `npx playwright test` with a build in place.

## Routes
| Route | What it is |
|---|---|
| `/` | Overview, with Flow B running in the phone |
| `/app/[flow]/[step]` | The prototype. Full screen on phones, in an iPhone 17 frame on larger screens |
| `/blueprint` | Service blueprint: today, and with the concept |
| `/states` | Screens: every screen and edge state |

Flows: `a` today, `b` check with them first, `c` I opened it, `d` the hacked sender.
Add `?lang=hi` or `?size=130` to any `/app` or `/states` link. Edge states have links too, for example `/app/b/b2?chat=family`.

## Where things are
- `data/recovery.ts` the steps after opening the file, for Papa and for Rohan
- `data/research.ts` what people said, and a space for the number interviewed
- `data/files.ts` what happens to each kind of file, and the length of the wait
- `data/` cast, flow list, blueprint and strings (`en`, `hi`, `kn`)
- `components/app/` the phone screens
- `components/PhoneStage.tsx` the iPhone frame, in CSS
- `tests/play.spec.ts` plays every flow by pressing its buttons, and `tests/sweep.spec.ts` visits every screen. Both run at six sizes, three languages and two text sizes, and look for overlaps, cut-off buttons, sliced text and a main button that moves
- `tests/flows.spec.ts`, `tests/quality.spec.ts` what the screens say, accessibility and touch targets
- `scripts/sheets.mjs` contact sheets of every screen, 12 to an image
- `docs/WHATSAPP-SPEC.md` measurements of WhatsApp for iPhone, and where they came from
- `docs/DECISIONS.md` decisions and open questions
- `docs/TRANSLATIONS.md` the Hindi and Kannada still need a native speaker

Icons are drawn for this project, except the phone handset, which is from Feather (MIT). Fonts are Inter and Noto Sans (SIL Open Font Licence); Apple devices use their own system font.
