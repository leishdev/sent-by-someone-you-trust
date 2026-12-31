import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-2 px-6 text-center">
      <h1 className="text-[22px] leading-7 font-semibold">This page doesn&apos;t exist.</h1>
      <Link href="/" className="flex min-h-12 items-center font-medium underline underline-offset-4">Go to the home page</Link>
    </main>
  );
}
