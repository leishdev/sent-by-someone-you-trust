// Makes the PNG icons and the share image. Needs the site running at BASE.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const base = process.env.BASE ?? "http://localhost:4391";
const b = await chromium.launch();
const svg = readFileSync("public/icon.svg", "utf8");
for (const s of [192, 512]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${s}px}</style>${svg}`);
  await p.screenshot({ path: `public/icon-${s}.png` });
}
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(base + "/");
await p.addStyleTag({ content: `nav,.chat-scroll>div>p,.hero>div:first-child p,.hero>div:first-child>div,.hub-phone>:not(.hub-fit),section,footer{display:none!important}
.hero{height:630px;overflow:hidden;max-width:none!important;padding:0 40px 0 80px!important;grid-template-columns:1fr 500px!important;align-items:center}.hero>div:first-child{padding:0!important}
.hub-phone{height:630px;padding:0!important;justify-content:flex-end!important}.hub-fit{zoom:1!important}.hub-phone .fit{zoom:.98!important;margin-bottom:36px}h1{font-size:68px!important;line-height:70px!important}` });
await p.waitForTimeout(900);
await p.screenshot({ path: "public/og.png" });
await b.close();
