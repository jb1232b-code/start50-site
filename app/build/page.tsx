import type { Metadata } from "next";
import { BuilderApp } from "@/components/build/builder-app";

export const metadata: Metadata = {
  title: "Build your website — Start50",
  description: "Describe your business and we'll build your website in minutes. Refine it by chat, then publish from $50.",
  robots: { index: false }, // the live builder is an app surface, not an SEO page
};

// Generate/edit are LLM calls that can run tens of seconds; give the serverless
// function the max Hobby allows so edits don't get killed mid-flight. The client also
// guards with its own timeout + graceful recovery, so the UI never hangs regardless.
export const maxDuration = 60;

export default async function BuildPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string; industry?: string; template?: string; campaign?: string }>;
}) {
  const sp = await searchParams;
  const seedIdea = sp.idea ? decodeURIComponent(sp.idea) : undefined;
  const raw = sp.industry ?? sp.template;
  const seedIndustry = raw ? decodeURIComponent(raw) : undefined;
  return <BuilderApp seedIdea={seedIdea} seedIndustry={seedIndustry} />;
}
