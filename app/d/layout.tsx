import type { Metadata } from "next";

/** Pages on a customer's own domain never carry Start50's default title or description. */
export const metadata: Metadata = { title: { absolute: "Page not found" }, description: null, robots: { index: false } };

export default function DomainLayout({ children }: { children: React.ReactNode }) {
  return children;
}
