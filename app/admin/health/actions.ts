"use server";

import { requireAdmin } from "@/lib/admin/access";
import { sendAlert } from "@/lib/ops/alert";

/** Send a test alarm to the phone, so the admin can see the channel works. */
export async function sendTestAlert(): Promise<void> {
  await requireAdmin("/admin/health");
  await sendAlert("test", "Website alert: test", "This is a test alarm from your admin page. Alarms are working.", { force: true });
}
