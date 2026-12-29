import type { Metadata } from "next";
import { DISCLAIMER, Footer, Heading, SiteNav } from "@/components/Site";
import { StatesGrid } from "@/components/StatesGrid";

export const metadata: Metadata = { title: "Every screen and state", description: "All screens and edge states of the concept in one place, in three languages, light and dark, at normal and large text." };
export default function Page() {
  return (
    <>
      <SiteNav here="/states" />
      <main className="mx-auto max-w-[1280px] px-6 pb-20 sm:px-10">
        <header className="pt-8 pb-10 sm:pt-12">
          <Heading second="Tap any screen to open it.">Every screen and state</Heading>
          <p className="mt-5 text-sm text-ink-2">{DISCLAIMER}</p>
        </header>
        <StatesGrid />
      </main>
      <Footer />
    </>
  );
}
