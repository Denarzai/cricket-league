import type { Metadata } from "next";
import Link from "next/link";
import { getUpcomingMatches } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import PageHeader from "@/components/PageHeader";
import TicketForm from "@/components/TicketForm";

export const metadata: Metadata = {
  title: "Buy Tickets",
  description: "Book tickets for upcoming IPL matches.",
};

// Server Component: loads the upcoming matches and the logged-in user.
// Anyone can look at this page, but only logged-in fans see the form,
// and the Server Action checks the login again when the form is sent.
export default async function TicketsPage({ searchParams }: { searchParams: Promise<{ match?: string }> }) {
  const [{ match }, user, upcomingMatches] = await Promise.all([searchParams, getCurrentUser(), getUpcomingMatches()]);

  return (
    <div>
      <PageHeader
        title="Buy Tickets"
        subtitle="Book seats for an upcoming match. General ₹800, Premium ₹2500, VIP ₹6000."
      />
      {user ? (
        <TicketForm upcomingMatches={upcomingMatches} defaultMatchId={match} defaultName={user.name} defaultEmail={user.email} />
      ) : (
        <div className="floodlights rounded-3xl p-8 text-center text-white">
          <p className="font-display text-3xl font-bold">Log in to book tickets</p>
          <p className="mt-2 text-slate-300">Your bookings are saved to your account so you can view or cancel them later.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href={`/login?callbackUrl=${encodeURIComponent("/tickets" + (match ? `?match=${match}` : ""))}`} className="rounded-lg bg-gold px-6 py-3 font-bold text-night hover:bg-gold-dark">
              Log in
            </Link>
            <Link href="/register" className="rounded-lg border-2 border-white/70 px-6 py-3 font-bold hover:bg-white hover:text-night">
              Create account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
