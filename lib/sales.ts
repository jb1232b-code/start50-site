import "server-only";

/* The sales WhatsApp line. SERVER ONLY, on purpose: the number is never written on a page
   and never sent to the browser as text. Visitors reach it through /go/sales-whatsapp, which
   hands them straight to WhatsApp. It is a sales line, not a support line. */
export const SALES_WHATSAPP = "6581635074";
export const SALES_WHATSAPP_GREETING = "Hi Start50, I have a sales enquiry.";
