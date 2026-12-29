import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOwnedSite } from "@/lib/db/records";
import { BuilderApp } from "@/components/build/builder-app";

export const metadata: Metadata = { title: "Edit your website — Start50", robots: { index: false } };
export const dynamic = "force-dynamic";
// Chat edits and premium images are long AI calls — same budget as the builder.
export const maxDuration = 300;

/** The owner's editor for a published site. Only the account that owns the site can open it. */
export default async function EditSitePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/portal/edit/${siteId}`)}`);
  const row = await getOwnedSite(siteId, user.id);
  if (!row) notFound();
  const slug = row.data.publicSlug;
  return <BuilderApp edit={{ siteId, site: row.data, liveUrl: slug ? `/s/${slug}` : "/portal" }} />;
}
