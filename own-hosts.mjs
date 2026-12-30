/**
 * Start50's own addresses, as patterns matched against the whole host name. A request for any
 * OTHER host is a customer's domain and is served that customer's website (see
 * app/d/[host]/[[...path]]/page.tsx). Add a host here before pointing a new Start50 address
 * at this app, or it will be treated as a customer's domain.
 *
 * Used by next.config.mjs (the address mapping) and middleware.ts (sign-in guard).
 */
export const OWN_HOSTS = [
  "(www\\.)?start50\\.co",
  "(www\\.)?start50\\.io",
  ".*\\.vercel\\.app",
  "localhost(:\\d+)?",
  "127\\.0\\.0\\.1(:\\d+)?",
];

const OWN = new RegExp(`^(?:${OWN_HOSTS.join("|")})$`, "i");

/** True when the host is one of Start50's own addresses. */
export function isOwnHost(host) {
  return OWN.test((host ?? "").trim());
}
