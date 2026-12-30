import Link from "next/link";
import { Glyph } from "@/components/app/ios";
import { HubPhone } from "@/components/HubPhone";
import { APK_NOTE, DISCLAIMER, Footer, Heading, SiteNav } from "@/components/Site";
import { FLOWS, stepHref, type FlowId } from "@/data/flows";

export default function Hub() {
  return (
    <>
      <SiteNav here="/" />
      <main>
        <div className="hero mx-auto grid max-w-[1200px] items-center px-6 sm:px-10 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-16">
          <div className="pt-10 pb-6 lg:py-0">
            <Heading>Sent by someone you trust</Heading>
            <p className="mt-5 max-w-[30em] text-[19px] leading-[28px] text-ink-2">
              When a hacked relative sends a dangerous file on WhatsApp, this concept says what the file is and makes calling them the easy next step.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/app/b/b1" className="flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-white hover:bg-black">Open the prototype</Link>
              <Link href="/blueprint" className="flex min-h-12 items-center font-medium underline-offset-4 hover:underline">See the blueprint</Link>
            </div>
          </div>
          <div className="hub-phone rise-late flex flex-col items-center gap-8 pt-6 pb-8 lg:pt-2">
            <div className="hub-fit"><HubPhone /></div>
            <div className="max-w-[44ch] text-center text-[13px] leading-[18px] text-ink-2"><p>{APK_NOTE}</p><p>{DISCLAIMER}</p></div>
          </div>
        </div>

        <section aria-label="Flows" className="mx-auto max-w-[1200px] px-6 pt-12 pb-20 sm:px-10 sm:pt-20 sm:pb-28">
          <Heading level={2}>Four flows, one evening</Heading>
          <ul className="mt-8 border-b border-line">
            {(Object.keys(FLOWS) as FlowId[]).map((f) => (
              <li key={f} className="border-t border-line">
                <Link href={stepHref(FLOWS[f].start)} className="group flex items-center gap-4 py-5">
                  <span className="flex-1 md:grid md:grid-cols-[2fr_3fr] md:gap-8"><span className="block text-[19px] font-medium underline-offset-4 group-hover:underline">{FLOWS[f].name}</span><span className="mt-1 block text-[17px] text-ink-2 md:mt-0">{FLOWS[f].line}</span></span>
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
