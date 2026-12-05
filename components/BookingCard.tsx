import Link from "next/link";
import Badge from "./Badge";
import { formatDate } from "@/lib/utils";
import { bookingStatusLabels, standLabels } from "@/lib/labels";
import type { BookingStatus, Stand } from "@/types";

// One booking in a list (fan dashboard and admin pages)
interface BookingCardProps {
  booking: {
    id: string;
    stand: Stand;
    quantity: number;
    total: number;
    status: BookingStatus;
    match: { matchNo: number; date: Date; time: string; homeTeam: { shortName: string }; awayTeam: { shortName: string } };
  };
  href: string;
}

export default function BookingCard({ booking, href }: BookingCardProps) {
  const cancelled = booking.status === "CANCELLED";
  return (
    <Link href={href} className={`block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-lg ${cancelled ? "opacity-60" : ""}`}>
      <div className="flex items-center justify-between">
        <p className="font-display text-2xl font-bold text-night">
          {booking.match.homeTeam.shortName} vs {booking.match.awayTeam.shortName}
        </p>
        <Badge text={bookingStatusLabels[booking.status]} color={cancelled ? "red" : "green"} />
      </div>
      <p className="text-sm text-slate-500">
        Match {booking.match.matchNo} · {formatDate(booking.match.date)}, {booking.match.time}
      </p>
      <p className="mt-2 text-sm">
        {booking.quantity} × {standLabels[booking.stand]} · <b>₹{booking.total.toLocaleString()}</b>
      </p>
    </Link>
  );
}
