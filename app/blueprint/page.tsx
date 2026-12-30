import type { Metadata } from "next";
import { Blueprint } from "@/components/Blueprint";
import { Footer, Heading, SiteNav } from "@/components/Site";
import { NOT_DONE } from "@/data/blueprint";

export const metadata: Metadata = { title: "Service blueprint", description: "One evening, from the file arriving to getting the money and the account back. Today, and with the concept." };
export default function Page() {
  return (
    <>
      <SiteNav here="/blueprint" />
      <main className="mx-auto max-w-[1200px] px-6 pb-20 sm:px-10">
        <header className="pt-8 pb-10 sm:pt-12">
          <Heading>One evening, end to end</Heading>
          <p className="mt-4 text-[17px] leading-6 text-ink-2">Who does what as the file arrives, spreads and gets opened, and where it goes wrong today.</p>
        </header>
        <Blueprint />
        <section className="mt-24">
          <Heading level={2}>What I didn&apos;t do, and why</Heading>
          <dl className="mt-8 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {NOT_DONE.map(([a, b]) => <div key={a} className="border-t border-line pt-6"><dt className="text-lg font-medium">{a}</dt><dd className="mt-3 max-w-[52ch] leading-[26px] text-ink-2">{b}</dd></div>)}
          </dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
