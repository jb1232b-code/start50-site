"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import Script from "next/script";
import {
  analyticsEnabled,
  CONSENT_STORAGE_KEY,
  GA4_ID,
  GOOGLE_ADS_ID,
  META_PIXEL_ID,
} from "@/lib/analytics/config";
import { captureAttribution } from "@/lib/analytics/events";

/* -------------------------------------------------------------------------
   Consent-gated analytics. Everything here is inert until real IDs are set
   in env (see lib/analytics/config.ts). When IDs exist, trackers load only
   after the visitor grants consent (GDPR/consent-mode friendly).
   ------------------------------------------------------------------------- */

type ConsentState = "unset" | "granted" | "denied";

const ConsentContext = createContext<{
  consent: ConsentState;
  accept: () => void;
  reject: () => void;
}>({ consent: "unset", accept: () => {}, reject: () => {} });

export const useConsent = () => useContext(ConsentContext);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>("unset");

  useEffect(() => {
    // First-touch marketing attribution (first-party, no third-party cookies).
    captureAttribution();
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === "granted" || saved === "denied") setConsent(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const persist = useCallback((v: ConsentState) => {
    setConsent(v);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, v);
    } catch {
      /* ignore */
    }
  }, []);

  const accept = useCallback(() => persist("granted"), [persist]);
  const reject = useCallback(() => persist("denied"), [persist]);

  return (
    <ConsentContext.Provider value={{ consent, accept, reject }}>
      {children}
      {analyticsEnabled && consent === "granted" && <AnalyticsScripts />}
      {analyticsEnabled && consent === "unset" && <ConsentBanner />}
    </ConsentContext.Provider>
  );
}

function AnalyticsScripts() {
  return (
    <>
      {(GA4_ID || GOOGLE_ADS_ID) && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID || GOOGLE_ADS_ID}`}
            strategy="afterInteractive"
          />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${
              GA4_ID ? `gtag('config','${GA4_ID}',{anonymize_ip:true});` : ""
            }${GOOGLE_ADS_ID ? `gtag('config','${GOOGLE_ADS_ID}');` : ""}`}
          </Script>
        </>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

function ConsentBanner() {
  const { accept, reject } = useConsent();
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4">
      <div className="container">
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-navy/95 p-5 text-white shadow-2xl backdrop-blur md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-sm text-white/80">
            We use cookies to understand traffic and improve Start50. You can accept analytics
            cookies or continue with only what&apos;s essential. See our{" "}
            <Link href="/legal/cookies" className="font-semibold text-gold underline-offset-2 hover:underline">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="flex shrink-0 gap-3">
            <button
              onClick={reject}
              className="rounded-full border border-white/30 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Essential only
            </button>
            <button
              onClick={accept}
              className="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-navy transition-all hover:brightness-105"
            >
              Accept analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
