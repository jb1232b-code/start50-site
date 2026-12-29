import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRecords } from "@/lib/db/records";
import { getSiteAccess, settleOpenCheckouts } from "@/lib/portal/entitlements";
import { PortalShell } from "@/components/portal/portal-shell";

export const metadata: Metadata = {
  title: "Your dashboard — Start50",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function PortalPage({ searchParams }: { searchParams: Promise<{ paid?: string; tab?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/portal");
  const sp = await searchParams;

  // Confirm any payment that has come through since the last visit BEFORE reading what is
  // unlocked, so a customer returning from checkout (or one who closed the tab) sees it.
  const unlocked = await settleOpenCheckouts(user.id);
  const { orders, sites } = await getUserRecords();
  const access = await Promise.all(sites.filter((s) => s.status === "live").map((s) => getSiteAccess(s)));

  return (
    <PortalShell
      email={user.email ?? ""}
      // A checkout that was started but never paid is not an order the customer made.
      orders={orders.filter((o) => !o.feature || o.state === "paid")}
      sites={sites}
      access={access}
      unlocked={unlocked}
      returnedFromCheckout={Boolean(sp?.paid)}
      initialTab={sp?.tab}
    />
  );
}
