/**
 * Social links shown at the bottom of every generated site. Client-safe (no server imports).
 * The owner may enter a full URL or just a handle; with nothing entered the icon links to the
 * platform's own home page (owner decision, 29 Dec 2026).
 */
export const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", home: "https://www.instagram.com", profile: "https://www.instagram.com/", hosts: ["instagram.com"] },
  { key: "linkedin", label: "LinkedIn", home: "https://www.linkedin.com", profile: "https://www.linkedin.com/company/", hosts: ["linkedin.com"] },
  { key: "x", label: "X", home: "https://x.com", profile: "https://x.com/", hosts: ["x.com", "twitter.com"] },
] as const;

export type SocialKey = (typeof SOCIAL_PLATFORMS)[number]["key"];
export type SocialLinks = Partial<Record<SocialKey, string>>;

/** The address an icon should open: the owner's page if they gave one, else the platform home. */
export function socialUrl(key: SocialKey, value?: string): string {
  const p = SOCIAL_PLATFORMS.find((x) => x.key === key)!;
  const v = (value ?? "").trim();
  if (!v) return p.home;
  // A pasted address, with or without the scheme (instagram.com/name, www.linkedin.com/in/name).
  if (/^https?:\/\//i.test(v) || /^(www\.)?[a-z0-9-]+\.[a-z]{2,}\//i.test(v)) {
    try {
      const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      if (u.protocol === "http:" || u.protocol === "https:") return u.toString();
    } catch { /* fall through to the home page */ }
    return p.home;
  }
  // A handle: "@name", "name", or for LinkedIn "in/name" / "company/name".
  const handle = v.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  if (!/^[A-Za-z0-9._\-/]{1,80}$/.test(handle)) return p.home;
  if (key === "linkedin" && /^(in|company|school)\//i.test(handle)) return `https://www.linkedin.com/${handle}`;
  return p.profile + handle;
}
