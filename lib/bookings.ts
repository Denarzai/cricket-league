import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { standPrices } from "@/lib/labels";
import type { CurrentUser } from "@/lib/session";

// Booking logic shared by the Server Action (the tickets form) and the
// Route Handler (POST /api/bookings), so both follow exactly the same rules.

// Fields returned for a booking (with the match and its teams)
export const bookingFields = {
  id: true, fullName: true, email: true, phone: true, stand: true, quantity: true, total: true,
  status: true, createdAt: true, userId: true,
  match: {
    select: {
      id: true, matchNo: true, date: true, time: true, venue: true, status: true,
      homeTeam: { select: { name: true, shortName: true, slug: true } },
      awayTeam: { select: { name: true, shortName: true, slug: true } },
    },
  },
} satisfies Prisma.BookingSelect;

type BookingInput = {
  fullName: string; email: string; phone: string; matchId: string;
  stand: "GENERAL" | "PREMIUM" | "VIP"; quantity: number;
};

// Returns either { booking } or { error, status }
export async function createBooking(user: CurrentUser, input: BookingInput) {
  const match = await prisma.match.findUnique({ where: { id: input.matchId } });
  if (!match) return { error: "Match not found.", status: 404 } as const;
  if (match.status !== "UPCOMING") return { error: "Tickets are only sold for upcoming matches.", status: 400 } as const;

  // The price is worked out HERE on the server, never taken from the browser
  const total = standPrices[input.stand] * input.quantity;

  const booking = await prisma.booking.create({
    data: { ...input, total, userId: user.id },
    select: bookingFields,
  });
  return { booking } as const;
}

// Can this user see / change this booking?
// The owner can, and so can an admin. Everybody else cannot.
export function canAccessBooking(user: CurrentUser, booking: { userId: string }) {
  return user.role === "ADMIN" || booking.userId === user.id;
}
