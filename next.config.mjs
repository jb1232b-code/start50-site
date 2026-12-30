import { OWN_HOSTS } from "./own-hosts.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  eslint: {
    // Keep production builds unblocked by lint during staged delivery;
    // lint is run separately via `npm run lint`.
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          // On a customer's domain EVERY address shows that customer's website, including
          // /portal, /admin, /login and /api/*: none of Start50's own pages are reachable
          // there. Only what the website itself needs passes through untouched: its scripts
          // and styles (/_next), the brand files it may reference, and its contact form.
          source: "/:path((?!_next/|api/site/message$|favicon\\.ico$).*)",
          has: [{ type: "host", value: "(?<host>.+)" }],
          missing: OWN_HOSTS.map((value) => ({ type: "host", value })),
          destination: "/d/:host/:path",
        },
      ],
    };
  },
};

export default nextConfig;
