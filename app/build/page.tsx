import type { Metadata } from "next";
import { BuilderApp } from "@/components/build/builder-app";
import { getTemplate } from "@/lib/catalog/templates";

export const metadata: Metadata = {
  title: "Build your website — Start50",
  description: "Describe your business and we'll build your website in minutes. Refine it by chat, then publish from $50.",
  robots: { index: false }, // the live builder is an app surface, not an SEO page
};

// Generate/edit/premium-images are LLM + AI-image calls that can run over a minute;
// give the serverless function the max Vercel Pro allows so they finish instead of
// being killed mid-flight. The client also guards with its own timeout + graceful
// recovery, so the UI never hangs regardless.
export const maxDuration = 300;

export default async function BuildPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string; industry?: string; template?: string; campaign?: string }>;
}) {
  const sp = await searchParams;
  const seedIdea = sp.idea ? decodeURIComponent(sp.idea) : undefined;
  const tpl = sp.template ? getTemplate(decodeURIComponent(sp.template)) : undefined;
  if (tpl) {
    const { id, name, industry, industryLabel, look, layout, seed, hero, palette } = tpl;
    return <BuilderApp seedIdea={seedIdea} template={{ id, name, industry, industryLabel, look, layout, seed, hero, palette }} />;
  }
  const raw = sp.industry ?? sp.template;
  const seedIndustry = raw ? decodeURIComponent(raw) : undefined;
  return <BuilderApp seedIdea={seedIdea} seedIndustry={seedIndustry} />;
}
