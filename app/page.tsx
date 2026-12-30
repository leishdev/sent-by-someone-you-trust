import Link from "next/link";
import { HubPhone } from "@/components/HubPhone";
import { Icon } from "@/components/Icon";
import { APK_NOTE, DISCLAIMER, Footer, Heading, SiteNav } from "@/components/Site";
import { FLOWS, stepHref, type FlowId } from "@/data/flows";

export default function Hub() {
  return (
    <>
      <main>
      <div className="overflow-hidden">
        <SiteNav here="/" />
        <div className="hero mx-auto grid max-w-[1280px] items-center px-6 sm:px-10 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-8">
          <div className="pt-8 lg:py-16">
            <Heading second="When a hacked relative sends a dangerous file.">Sent by someone you trust</Heading>
            <p className="mt-6 max-w-[54ch] text-[17px] leading-[26px]">
              In India, scammers hide phone-hijacking apps inside wedding invitations and bills, then send them from a hacked relative&apos;s WhatsApp. People open the file because they trust the sender. This concept puts the check at the tap, and makes calling the sender the easy way out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/app/b/b1" className="flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-medium text-paper hover:bg-black">Open the prototype<Icon name="arrow_forward" size={20} /></Link>
              <Link href="/blueprint" className="flex min-h-12 items-center rounded-full px-5 font-medium hover:bg-ink/5 max-[480px]:px-0">See the blueprint</Link>
            </div>
          </div>
          <div className="hub-phone rise flex flex-col items-center gap-10 py-10">
            <HubPhone />
            <div className="max-w-[44ch] text-center text-sm text-ink-2"><p>{APK_NOTE}</p><p className="mt-1">{DISCLAIMER}</p></div>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[1280px] px-6 py-16 sm:px-10 sm:py-24">
        <Heading level={2}>Four flows, one evening</Heading>
        <ul className="mt-10 grid sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-4 lg:gap-x-8">
          {(Object.keys(FLOWS) as FlowId[]).map((f) => (
            <li key={f} className="border-t border-ink">
              <Link href={stepHref(FLOWS[f].start)} className="group flex h-full flex-col pt-4 pb-10">
                <span className="text-lg font-medium">{f.toUpperCase()}. {FLOWS[f].name}</span>
                <span className="mt-2 mb-4 text-ink-2">{FLOWS[f].line}</span>
                <span className="mt-auto flex items-center gap-1 font-medium underline-offset-4 group-hover:underline">Open flow {f.toUpperCase()}<Icon name="arrow_forward" size={18} /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-1 text-lg font-medium">
          <Link href="/blueprint" className="flex min-h-12 items-center gap-2 underline-offset-4 hover:underline">Service blueprint: today and with the concept<Icon name="arrow_forward" size={20} /></Link>
          <Link href="/states" className="flex min-h-12 items-center gap-2 underline-offset-4 hover:underline">Every screen and edge state<Icon name="arrow_forward" size={20} /></Link>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
