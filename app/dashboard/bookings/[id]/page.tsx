import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatDate, isObjectId } from "@/lib/utils";
import { bookingStatusLabels, standLabels } from "@/lib/labels";
import CancelBookingButton from "@/components/CancelBookingButton";

export const metadata: Metadata = { title: "Booking" };

// /dashboard/bookings/<id> — one booking.
// OWNERSHIP CHECK: we search for a booking with this id AND my user id.
// If you change the id in the URL to someone else's booking, nothing is found -> 404.
export default async function BookingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/bookings/${id}`);
  const { new: isNew } = await searchParams;

  if (!isObjectId(id)) notFound();

  const booking = await prisma.booking.findFirst({
    // Admins may open any booking; everyone else only their own
    where: user.role === "ADMIN" ? { id } : { id, userId: user.id },
    include: { match: { include: { homeTeam: true, awayTeam: true } } },
  });
  if (!booking) notFound();

  const { match } = booking;
  const cancelled = booking.status === "CANCELLED";

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-night shadow-sm ring-1 ring-slate-200 hover:ring-night">
        ← Back to my dashboard
      </Link>

      {/* Same paper-ticket look as A3, now showing a REAL saved booking */}
      <div className={`mx-auto max-w-3xl overflow-hidden rounded-3xl shadow-xl md:flex ${isNew ? "motion-safe:animate-rise" : ""}`}>
        <div className="floodlights flex-1 p-6 text-white sm:p-8">
          <p className="font-display text-xl font-bold text-gold">{cancelled ? "❌ Booking cancelled" : isNew ? "✅ Booking confirmed" : "🎟️ Your booking"}</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Match {match.matchNo}: {match.homeTeam.name} vs {match.awayTeam.name}
          </h1>
          <p className="mt-2 text-slate-300">{formatDate(match.date)}, {match.time} · {match.venue}</p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-400">Name</dt><dd className="font-semibold">{booking.fullName}</dd></div>
            <div><dt className="text-slate-400">Stand</dt><dd className="font-semibold">{standLabels[booking.stand]}</dd></div>
            <div><dt className="text-slate-400">Tickets</dt><dd className="font-semibold">{booking.quantity}</dd></div>
            <div><dt className="text-slate-400">Email</dt><dd className="break-all font-semibold">{booking.email}</dd></div>
            <div><dt className="text-slate-400">Phone</dt><dd className="font-semibold">{booking.phone}</dd></div>
            <div><dt className="text-slate-400">Status</dt><dd className="font-semibold">{bookingStatusLabels[booking.status]}</dd></div>
          </dl>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t-4 border-dashed border-night bg-gold p-6 text-night md:w-60 md:border-l-4 md:border-t-0">
          <div>
            <p className="text-sm font-semibold">Booking ID</p>
            <p className="break-all font-display text-lg font-extrabold">{booking.id.slice(-8).toUpperCase()}</p>
            <p className="mt-3 text-sm font-semibold">Total</p>
            <p className="font-display text-3xl font-extrabold">₹{booking.total.toLocaleString()}</p>
          </div>
          {!cancelled && match.status === "UPCOMING" && <CancelBookingButton bookingId={booking.id} />}
        </div>
      </div>
    </div>
  );
}
