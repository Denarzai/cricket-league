import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAuth, jsonError, readJson, serverError } from "@/lib/api";
import { bookingStatusSchema, fieldErrors } from "@/lib/validations";
import { bookingFields, canAccessBooking } from "@/lib/bookings";
import { isObjectId } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

// Loads the booking and runs the ownership check.
// Someone else's booking answers 404 (not 403) so we do not even reveal that it exists.
async function loadOwnBooking(id: string) {
  const { user, error } = await apiAuth();
  if (error) return { error };
  if (!isObjectId(id)) return { error: jsonError("Booking not found.", 404) };

  const booking = await prisma.booking.findUnique({ where: { id }, select: bookingFields });
  if (!booking || !canAccessBooking(user, booking)) return { error: jsonError("Booking not found.", 404) };
  return { user, booking };
}

// GET /api/bookings/:id — owner or admin
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { error, booking } = await loadOwnBooking((await params).id);
    if (error) return error;
    return NextResponse.json({ data: booking });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/bookings/:id  body: { "status": "CANCELLED" }
// The owner may only CANCEL. Only an admin may set a booking back to CONFIRMED.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { error, user, booking } = await loadOwnBooking((await params).id);
    if (error) return error;

    const body = await readJson(req);
    if (!body) return jsonError("Request body must be valid JSON.", 400);
    const parsed = bookingStatusSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid status.", 400, fieldErrors(parsed.error));

    if (parsed.data.status === "CONFIRMED" && user.role !== "ADMIN") {
      return jsonError("Only an admin can re-confirm a booking.", 403);
    }

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: parsed.data.status },
      select: bookingFields,
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/bookings/:id — owner or admin
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { error, booking } = await loadOwnBooking((await params).id);
    if (error) return error;
    await prisma.booking.delete({ where: { id: booking.id } });
    return NextResponse.json({ message: "Booking deleted." });
  } catch (err) {
    return serverError(err);
  }
}
