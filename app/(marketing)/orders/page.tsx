import { redirect } from "next/navigation";

// Orders now live in the dashboard.
export default function OrdersPage() {
  redirect("/portal");
}
