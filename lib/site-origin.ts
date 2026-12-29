/** The site's public origin, for links that leave the browser (emails). Never from user input. */
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://start50.co").replace(/\/$/, "");

/** The path a buyer follows to attach a guest purchase to their account. */
export function claimPath(orderId: string, token: string): string {
  return `/claim?order=${encodeURIComponent(orderId)}&t=${encodeURIComponent(token)}`;
}
