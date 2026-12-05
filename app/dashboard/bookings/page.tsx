import { redirect } from "next/navigation";

// /dashboard/bookings has no page of its own: the list is on /dashboard
export default function BookingsIndex() {
  redirect("/dashboard");
}
