import { ComingSoon } from "@/components/marketing/coming-soon";

const titles: Record<string, string> = {
  terms: "Terms & conditions",
  privacy: "Privacy policy",
  refunds: "Refund policy",
  "acceptable-use": "Acceptable use policy",
  "domain-terms": "Domain registration terms",
  cookies: "Cookie policy",
};

export default async function Page({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  return <ComingSoon title={titles[doc] ?? "Legal"} eyebrow="Legal · building in Stage 2" />;
}
