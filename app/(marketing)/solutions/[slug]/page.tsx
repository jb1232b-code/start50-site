import { ComingSoon } from "@/components/marketing/coming-soon";

const titles: Record<string, string> = {
  entrepreneurs: "Start50 for entrepreneurs",
  sme: "Start50 for small businesses",
  enterprise: "Start50 for enterprises",
  agencies: "Start50 for agencies & resellers",
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ComingSoon title={titles[slug] ?? "Start50 solutions"} eyebrow="Solutions · building in Stage 2" />;
}
