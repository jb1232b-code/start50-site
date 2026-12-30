import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRecords } from "@/lib/db/records";
import { getSiteAccess, settleOpenCheckouts } from "@/lib/portal/entitlements";
import { PortalShell } from "@/components/portal/portal-shell";
import { SupportChat } from "@/components/support/support-chat";
import { site } from "@/lib/site";
import { messageTimes } from "@/lib/db/messages";
import { listDomainsForUser } from "@/lib/domains/store";
import { registrarConfigured } from "@/lib/domains/provider";
import { registrarSandbox } from "@/lib/domains/runtime";
import type { SiteAccountState } from "@/lib/db/records";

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
  const live = sites.filter((s) => s.status === "live");
  const access = await Promise.all(live.map((s) => getSiteAccess(s)));
  // Contact-form messages per site: how many, and how many arrived since the owner last looked.
  const inbox = Object.fromEntries(await Promise.all(live.map(async (s) => {
    const times = await messageTimes(s.id).catch(() => [] as string[]);
    const readAt = (s.data as SiteAccountState).inbox?.readAt ?? "";
    return [s.id, { total: times.length, unread: times.filter((t) => t > readAt).length }] as const;
  })));

  return (
    <>
    <SupportChat supportEmail={site.contactEmail} />
    <PortalShell
      email={user.email ?? ""}
      // A checkout that was started but never paid is not an order the customer made.
      orders={orders.filter((o) => !o.feature || o.state === "paid")}
      sites={sites}
      access={access}
      inbox={inbox}
      domains={await listDomainsForUser(user.id).catch(() => [])}
      domainsOn={registrarConfigured()}
      domainsSandbox={registrarSandbox()}
      unlocked={unlocked}
      returnedFromCheckout={Boolean(sp?.paid)}
      initialTab={sp?.tab}
    />
    </>
  );
}
