import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FLOWS, STEPS } from "@/data/flows";

export const dynamicParams = false;
export const generateStaticParams = () => Object.entries(STEPS).map(([step, s]) => ({ flow: s.flow, step }));
type P = { params: Promise<{ flow: string; step: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { step } = await params;
  const s = STEPS[step];
  if (!s) return {};
  return { title: s.title, description: `${FLOWS[s.flow].name}. ${FLOWS[s.flow].line} An unofficial design concept.` };
}
// The screens render in the layout, so the phone stays mounted between steps.
export default async function Page({ params }: P) {
  const { flow, step } = await params;
  if (STEPS[step]?.flow !== flow) notFound();
  return null;
}
