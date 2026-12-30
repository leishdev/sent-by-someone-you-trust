// Draws public/wallpaper.svg: our own line pattern of everyday objects. Not WhatsApp's artwork.
import { writeFileSync } from "node:fs";
// Each drawing sits in a 40 x 40 box centred on 0,0.
const D = [
  "M-12-8h20v12a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8ZM8-4h4a4 4 0 0 1 0 8H8M-6-18c-3 3 3 4 0 7M2-18c-3 3 3 4 0 7", // cup
  "M-16 0a16 16 0 0 1 32 0c-4-4-7-4-10 0-4-4-8-4-12 0-3-4-6-4-10 0ZM0-1v13a4 4 0 0 1-8 0", // umbrella
  "M-14-14h12v28h-12ZM-2-12l11-3 6 26-11 3ZM-14-7h12M1-5l11-3", // books
  "M-14 12C-14-6 0-14 14-14 14 2 4 12-14 12ZM-14 12 6-6M-4 3v-8M1-1h8", // leaf
  "M0-18 12-3 0 9-12-3ZM0-18V9M-12-3h24M0 9c5 3-3 5 1 10", // kite
  "M-15 15l3-9L8-14l6 6L-6 12ZM4-10l6 6M-12 6l6 6", // pencil
  "M-10 0a6 6 0 1 0 .1 0ZM10 0a6 6 0 1 0 .1 0ZM-4 5c2-2 6-2 8 0M-16 4l-2-10M16 4l2-10", // glasses
  "M-6 8c0-5-5-7-5-13a11 11 0 0 1 22 0c0 6-5 8-5 13ZM-5 12H5M-3 16h6M-3 8v-8l3 2 3-2v8", // bulb
  "M-15 0 0-14 15 0M-11-3v17h22V-3M-3 14V5h6v9", // house
  "M-16 0C-8-10 6-10 12 0 6 10-8 10-16 0ZM12 0l7-7v14ZM-8-2h.1M-2-6c3 4 3 8 0 12", // fish
  "M-16-8h32v5a3 3 0 0 0 0 6v5h-32V3a3 3 0 0 0 0-6ZM5-8v16", // ticket
  "M-15-10h30v20h-30ZM-15-10 0 2l15-12", // letter
  "M2-12c9-2 13 5 11 12S1 13-6 12-16 2-10-5c4-5 7-6 12-7ZM2-12c0-4 2-6 6-6-1 4-3 6-6 6Z", // mango
  "M-9-16V2H9v-18M-9 2v14M9 2v14M-9-8H9M-9 2h18", // chair
  "M-8-14H8l6 14h-28ZM0 0v13M-8 14H8", // lamp
  "M-16-2h32c0 8-6 13-16 13S-16 6-16-2ZM-6 11v3H6v-3M-8-7c4-7 12-7 16 0", // bowl
  "M0-15a15 15 0 1 0 .1 0ZM0-8v8l6 4", // clock
  "M-16 8v-14l7 1c2 6 8 7 15 7 6 0 10 2 10 8ZM-16 12h32M-5-1l3-3M0 2l3-3", // shoe
  "M-6-16H5v14l9 7c4 4-2 11-8 8L-6 4ZM-6-11H5", // sock
  "M0-12a12 12 0 1 0 .1 0ZM-3-3h.1M3-3h.1M-3 3h.1M3 3h.1", // button
  "M-12-14 8 8M12-14-8 8M-11 7a4 4 0 1 0 .1 0ZM11 7a4 4 0 1 0 .1 0Z", // scissors
  "M-6 11V-13l15-3V8M-10 7a4 4 0 1 0 .1 0ZM5 4a4 4 0 1 0 .1 0ZM-6-7l15-3", // note
  "M0-16 9-4H5L13 7H-13L-5-4H-9ZM0 7v9", // tree
  "M-16 6h32l-6 9h-20ZM-1 3v-19L12 3ZM-4 3v-13L-13 3Z", // boat
  "M0-17c12 0 14 17 0 24-14-7-12-24 0-24ZM-3 7h6l1 4h-8ZM0 11c4 3-3 5 0 8", // balloon
  "M-15-9h7l3-4H5l3 4h7v20h-30ZM0-5a7 7 0 1 0 .1 0Z", // camera
  "M-13 14 3-2M3-2a8 8 0 1 0 11-11 8 8 0 0 0-11 11ZM-9 10l4 4", // spoon
  "M-10 0a6 6 0 1 0 .1-.1ZM-4 6H15M9 6v6M14 6v5", // key
  "M-10-15h20v30h-20ZM-10-9h20M-10 9h20M-2 12h4", // phone
  "M0 14C-20 0-12-14 0-5 12-14 20 0 0 14Z", // heart
  "M-13 14V-4l13-10 13 10v18ZM-13 5h26M-6-4H6", // birdhouse
  "M-16 4c-4-8 6-12 9-6 3-8 15-7 15 2 9-1 9 9 2 9h-20c-4 0-6-2-6-5Z", // cloud
];
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const C = 9, R = 11, W = 424, H = 468, cw = W / C, ch = H / R;
const pool = []; while (pool.length < C * R) { const a = D.map((_, i) => i); for (let i = a.length - 1; i; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } pool.push(...a); }
let out = "";
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
  const cx = (c + 0.5) * cw + (r % 2 ? 10 : -10) + (rnd() - 0.5) * 6, cy = (r + 0.5) * ch + (rnd() - 0.5) * 13 + (c % 2 ? 6 : -6);
  out += `<path transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${Math.round((rnd() - 0.5) * 80)}) scale(${(1.02 + rnd() * 0.22).toFixed(2)})" d="${D[pool[r * C + c]]}"/>`;
  // Small filler between drawings
  const fx = (c + 1) * cw - 2 + (r % 2 ? 10 : -10), fy = (r + 1) * ch + (c % 2 ? 5 : -5), k = Math.floor(rnd() * 4);
  if (fx < W - 6 && fy < H - 6) out += [`<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="2.6"/>`, `<path d="M${fx.toFixed(1)} ${(fy - 5).toFixed(1)}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4Z"/>`, `<rect x="${(fx - 6).toFixed(1)}" y="${(fy - 1.6).toFixed(1)}" width="12" height="3.2" rx="1.6"/>`, `<circle cx="${(fx - 4).toFixed(1)}" cy="${fy.toFixed(1)}" r="1.6"/><circle cx="${(fx + 4).toFixed(1)}" cy="${(fy + 2).toFixed(1)}" r="2.2"/>`][k];
}
writeFileSync("public/wallpaper.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#222" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${out}</g></svg>\n`);
