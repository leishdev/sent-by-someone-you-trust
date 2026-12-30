import type { Metadata } from "next";
import { Blueprint } from "@/components/Blueprint";
import { DISCLAIMER, Footer, Heading, SiteNav } from "@/components/Site";
import { NOT_DONE } from "@/data/blueprint";

export const metadata: Metadata = { title: "Service blueprint", description: "One evening, from the file arriving to getting the money and the account back. Today, and with the concept." };
export default function Page() {
  return (
    <>
      <SiteNav here="/blueprint" />
      <main className="mx-auto max-w-[1200px] px-6 pb-20 sm:px-10">
        <header className="pt-8 pb-10 sm:pt-12">
          <Heading second="Who acts, and where the handoffs break.">One evening, end to end</Heading>
          <p className="mt-5 text-sm text-ink-2">{DISCLAIMER}</p>
        </header>
        <Blueprint />
        <section className="mt-20 sm:mt-28">
          <Heading level={2}>What I didn&apos;t do, and why</Heading>
          <dl className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {NOT_DONE.map(([a, b]) => <div key={a} className="border-t border-line pt-4"><dt className="text-lg font-medium">{a}</dt><dd className="mt-2 max-w-[56ch] leading-[25px] text-ink-2">{b}</dd></div>)}
          </dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
