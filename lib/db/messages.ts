import "server-only";
import { getJson, listNames, putJson, removePaths, stampName, stampTime } from "./private-store";

/** A message a visitor sent through the contact form of a customer's website. */
export interface SiteMessage {
  id: string;
  at: string;
  name: string;
  email: string;
  message: string;
  /** The page of the site the form was on. */
  page?: string;
}

const folder = (siteId: string) => `messages/${siteId}`;
/** Most messages one site accepts in an hour (a flood is spam, not customers). */
const MAX_PER_HOUR = 30;

/** Store a visitor's message. Returns false when the site has received too many this hour. */
export async function addMessage(siteId: string, m: Omit<SiteMessage, "id" | "at">): Promise<boolean> {
  const hourAgo = Date.now() - 3_600_000;
  const recent = (await listNames(folder(siteId), MAX_PER_HOUR + 1))
    .filter((n) => new Date(stampTime(n) ?? 0).getTime() > hourAgo);
  if (recent.length >= MAX_PER_HOUR) return false;
  const id = stampName();
  await putJson(`${folder(siteId)}/${id}.json`, { ...m, id, at: new Date().toISOString() } satisfies SiteMessage);
  return true;
}

/** When each stored message arrived, newest first (cheap: no message is opened). */
export async function messageTimes(siteId: string, limit = 100): Promise<string[]> {
  return (await listNames(folder(siteId), limit)).map((n) => stampTime(n)).filter((t): t is string => !!t);
}

/** The newest messages of a site, opened. */
export async function listMessages(siteId: string, limit = 50): Promise<SiteMessage[]> {
  const names = await listNames(folder(siteId), limit);
  const all = await Promise.all(names.map((n) => getJson<SiteMessage>(`${folder(siteId)}/${n}`)));
  return all.filter((m): m is SiteMessage => !!m);
}

export async function deleteMessage(siteId: string, id: string): Promise<void> {
  if (!/^[0-9TZ]+_[a-z0-9]+$/.test(id)) return; // only names this module creates
  await removePaths([`${folder(siteId)}/${id}.json`]);
}
