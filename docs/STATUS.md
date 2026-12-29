# Where this stands
Built: Flows A to D, edge states, hub, 3D phone, controls, /blueprint, /states, three languages, dark mode, 130% text.
It builds cleanly. Only the desktop B2 screen and the light English Flow B grid have been looked at.

Left to do:
1. Look at every other screen: `npx next build`, `npx next start -p 4310`, `node scripts/look.mjs review/phase-6`.
2. Write CRITIQUE.md files and fix what they find.
3. Playwright flow tests, axe, Lighthouse. None have been run.
4. Missing files that pages already point to: public/og.png, public/icon.svg, public/icon-192.png, public/sw.js, and a web manifest.
5. README.
6. Vercel link, preview and production deploy (project `sent-by-someone-you-trust`). The hub footer already shows that URL, but nothing is deployed.
