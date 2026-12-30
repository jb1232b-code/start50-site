import { NextResponse } from "next/server";
import { SALES_WHATSAPP, SALES_WHATSAPP_GREETING } from "@/lib/sales";

/* Opens a WhatsApp chat with Start50 sales. The number lives on the server (lib/sales.ts)
   and is not printed anywhere on the site; this hand-off is the only way to it. */
export const dynamic = "force-dynamic";

export function GET() {
  const to = `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(SALES_WHATSAPP_GREETING)}`;
  return new NextResponse(null, {
    status: 302,
    headers: { Location: to, "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
