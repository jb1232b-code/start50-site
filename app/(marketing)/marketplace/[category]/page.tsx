import { ComingSoon } from "@/components/marketing/coming-soon";

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const name = category.charAt(0).toUpperCase() + category.slice(1);
  return <ComingSoon title={`Start50 ${name}`} eyebrow="Marketplace category · building in Stage 3" />;
}
