import type { Metadata, Viewport } from "next";
import { display, sans, serif, grotesk, poppins } from "./fonts";
import { site } from "@/lib/site";
import { ConsentProvider } from "@/components/analytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.pitch}`,
    template: `%s · ${site.name}`,
  },
  description:
    "Start50 is the most affordable way to launch and grow a digital business. Get a functional business website from $50, live in about 30 minutes. From Idea to Income, Faster.",
  keywords: [
    "cheap website",
    "$50 website",
    "business website",
    "landing page",
    "digital services marketplace",
    "web design",
    "small business website",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.pitch}`,
    description: "Your business website. $50. 30 minutes. From Idea to Income, Faster.",
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.pitch}`,
    description: "Your business website. $50. 30 minutes.",
  },
  icons: { icon: "/img/logo.png", apple: "/img/logo.png" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#090B25",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${serif.variable} ${grotesk.variable} ${poppins.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ConsentProvider>{children}</ConsentProvider>
      </body>
    </html>
  );
}
