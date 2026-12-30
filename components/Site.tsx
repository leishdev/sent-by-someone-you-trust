import Link from "next/link";
export const DISCLAIMER = "Unofficial concept by Leishemba Kanglei. Not affiliated with WhatsApp, Meta or Apple.";
export const APK_NOTE = "Shown on iPhone. The scam file itself only runs on Android.";
export const FIGMA = "https://www.figma.com/design/CN6E7ZYJO1IU2CcrNT6QIH";
export const SITE = "https://sent-by-someone-you-trust.vercel.app";

const link = "flex min-h-12 items-center px-3 text-ink-2 hover:text-ink aria-[current=page]:text-ink";
export function SiteNav({ here }: { here?: string }) {
  return (
    <nav aria-label="Main" className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-3 py-2 text-[15px] sm:px-7">
      <Link href="/" className={`${link} font-medium text-ink`} aria-current={here === "/" ? "page" : undefined}><span className="max-[480px]:hidden">Sent by someone you trust</span><span className="min-[481px]:hidden">Overview</span></Link>
      <div className="flex">
        <Link href="/app/b/b1" className={link}>Prototype</Link>
        <Link href="/blueprint" className={link} aria-current={here === "/blueprint" ? "page" : undefined}>Blueprint</Link>
        <Link href="/states" className={link} aria-current={here === "/states" ? "page" : undefined}>States</Link>
      </div>
    </nav>
  );
}
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-8 text-[15px] sm:px-10 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[52ch] text-ink-2">{DISCLAIMER}</p>
        <div className="-mx-3 flex flex-wrap">
          <a href={FIGMA} className={link}>First flows in Figma</a>
          <a href={SITE} className={link}>{SITE.replace("https://", "")}</a>
        </div>
      </div>
    </footer>
  );
}
export function Heading({ children, second, level = 1 }: { children: string; second?: string; level?: 1 | 2 }) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <H className={level === 1 ? "text-[40px] leading-[44px] font-semibold tracking-[-0.03em] sm:text-[56px] sm:leading-[60px]" : "text-[28px] leading-[34px] font-semibold tracking-[-0.02em]"}>
      {children}
      {second && <span className="mt-1 block text-ink-2">{second}</span>}
    </H>
  );
}
