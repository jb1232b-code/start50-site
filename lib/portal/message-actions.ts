"use server";

import { createClient } from "@/lib/supabase/server";
import { getOwnedSite, markInboxRead } from "@/lib/db/records";
import { deleteMessage, listMessages, type SiteMessage } from "@/lib/db/messages";

async function owner(siteId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return (await getOwnedSite(siteId, user.id)) ? user.id : null;
}

/** The owner opens their inbox: newest messages, and everything counts as read from now. */
export async function openInbox(siteId: string): Promise<{ ok: true; messages: SiteMessage[] } | { ok: false; error: string }> {
  const userId = await owner(siteId);
  if (!userId) return { ok: false, error: "Please sign in again." };
  try {
    const messages = await listMessages(siteId, 50);
    await markInboxRead(siteId, userId);
    return { ok: true, messages };
  } catch {
    return { ok: false, error: "Could not load your messages. Please try again." };
  }
}

export async function removeMessage(siteId: string, id: string): Promise<{ ok: boolean }> {
  if (!(await owner(siteId))) return { ok: false };
  await deleteMessage(siteId, id);
  return { ok: true };
}
