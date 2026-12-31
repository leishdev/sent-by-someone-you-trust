import Link from "next/link";
import { Glyph } from "@/components/app/ios";
import { HubPhone } from "@/components/HubPhone";
import { APK_NOTE, Footer, Heading, SiteNav } from "@/components/Site";
import { FINDINGS, SAMPLE } from "@/data/research";
import { FLOWS, stepHref, type FlowId } from "@/data/flows";

const STUDENT = `A student concept by Leishemba Kanglei, based on 16 survey responses and ${SAMPLE}.`;

export default function Hub() {
  return (
    <>
      <SiteNav here="/" />
      <main>
        <div className="hero mx-auto grid max-w-[1200px] items-center px-6 sm:px-10 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-16">
          {/* The bottom padding equals the note under the phone, so the text centres on the phone itself */}
          <div className="pt-4 pb-6 lg:pt-0 lg:pb-[84px]">
            <Heading>Sent by someone you trust</Heading>
            <p className="mt-4 max-w-[30em] text-[17px] leading-6 text-ink-2 sm:text-[19px] sm:leading-7">
              When a hacked relative sends a dangerous file on WhatsApp, this concept says what the file is and makes calling them the easy next step.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6 lg:mt-8">
              <Link href="/app/b/b1" className="flex min-h-12 items-center rounded-full bg-ink px-4 font-medium text-white hover:bg-black sm:px-6">Open the prototype</Link>
              <Link href="/blueprint" className="flex min-h-12 items-center font-medium underline-offset-4 hover:underline">See the blueprint</Link>
            </div>
            <p className="mt-8 hidden max-w-[52ch] text-[15px] leading-5 text-ink-2 lg:block">{STUDENT}</p>
          </div>
          <div className="hub-phone flex flex-col items-center gap-8 pt-2 pb-8">
            <div className="hub-fit"><HubPhone /></div>
            <div className="-mx-4 text-center text-[13px] leading-[18px] text-ink-2"><p>{APK_NOTE}</p><p>Not affiliated with WhatsApp, Meta or Apple.</p></div>
            <p className="text-[15px] leading-5 text-balance text-ink-2 lg:hidden">{STUDENT}</p>
          </div>
        </div>

        <section aria-label="Research" className="mx-auto max-w-[1200px] px-6 pt-12 sm:px-10 sm:pt-24">
          <Heading level={2}>What people told me</Heading>
          <div aria-hidden="true" className="mt-8 hidden pb-2 text-[15px] leading-5 text-ink-2 md:grid md:grid-cols-[2fr_3fr] md:gap-8 md:pr-[33px]"><p>Finding</p><p>What it changed</p></div>
          <ul className="mt-8 border-b border-line md:mt-0">
            {FINDINGS.map(([a, b]) => (
              <li key={a} className="border-t border-line py-5 text-[17px] leading-6 md:grid md:grid-cols-[2fr_3fr] md:gap-8 md:pr-[33px]"><p>{a}</p><p className="mt-1 text-ink-2 md:mt-0">{b}</p></li>
            ))}
          </ul>
          <p className="mt-4 text-[15px] leading-5 text-ink-2">16 survey responses, mostly people aged 18 to 24, and {SAMPLE}.</p>
        </section>

        <section aria-label="Flows" className="mx-auto max-w-[1200px] px-6 pt-16 pb-24 sm:px-10 sm:pt-24">
          <Heading level={2}>The four flows</Heading>
          <ul className="mt-8 border-b border-line">
            {(Object.keys(FLOWS) as FlowId[]).map((f) => (
              <li key={f} className="border-t border-line">
                <Link href={stepHref(FLOWS[f].start)} className="group flex items-center gap-4 py-5">
                  <span className="flex-1 md:grid md:grid-cols-[2fr_3fr] md:items-baseline md:gap-8"><span className="block text-[19px] font-medium underline-offset-4 group-hover:underline">{FLOWS[f].name}</span><span className="mt-1 block text-[17px] text-ink-2 md:mt-0">{FLOWS[f].line}</span></span>
                  <Glyph name="chevron" size={17} className="text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
