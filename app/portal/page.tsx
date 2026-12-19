import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRecords } from "@/lib/db/records";
import { PortalShell } from "@/components/portal/portal-shell";

export const metadata: Metadata = {
  title: "Your dashboard — Start50",
  robots: { index: false },
};

export default async function PortalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/portal");
  const { orders, sites } = await getUserRecords();
  return <PortalShell email={user.email ?? ""} orders={orders} sites={sites} />;
}
