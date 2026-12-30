import type { Metadata } from "next";
import { DisplayControls } from "@/components/Controls";
import { Footer, Heading, SiteNav } from "@/components/Site";
import { StatesGrid } from "@/components/StatesGrid";

export const metadata: Metadata = { title: "Every screen", description: "All screens of the concept in one place, in three languages, at normal and large text." };
export default function Page() {
  return (
    <>
      <SiteNav here="/states" />
      <main className="mx-auto max-w-[1200px] px-6 pb-20 sm:px-10">
        <header className="flex flex-col gap-6 pt-8 sm:pt-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Heading>Every screen</Heading>
            <p className="mt-4 text-[17px] leading-6 text-ink-2">Tap any screen to open it.</p>
          </div>
          <DisplayControls row />
        </header>
        <StatesGrid />
      </main>
      <Footer />
    </>
  );
}
