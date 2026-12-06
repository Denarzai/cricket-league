import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiAuth, jsonError, readJson, serverError } from "@/lib/api";
import { bookingSchema, fieldErrors } from "@/lib/validations";
import { bookingFields, createBooking } from "@/lib/bookings";

// GET /api/bookings?status=CONFIRMED  — login required.
// A fan gets ONLY their own bookings. An admin gets everybody's.
export async function GET(req: NextRequest) {
  try {
    const { user, error } = await apiAuth();
    if (error) return error;

    const where: Prisma.BookingWhereInput = user.role === "ADMIN" ? {} : { userId: user.id };
    const status = req.nextUrl.searchParams.get("status");
    if (status) {
      if (status !== "CONFIRMED" && status !== "CANCELLED") return jsonError("status must be CONFIRMED or CANCELLED.", 400);
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({ where, select: bookingFields, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ data: bookings });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/bookings — login required. Books tickets for the logged-in user.
export async function POST(req: NextRequest) {
  try {
    const { user, error } = await apiAuth();
    if (error) return error;

    const body = await readJson(req);
    if (!body) return jsonError("Request body must be valid JSON.", 400);

    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid booking data.", 400, fieldErrors(parsed.error));

    const result = await createBooking(user, parsed.data);
    if ("error" in result) return jsonError(result.error!, result.status!);
    return NextResponse.json({ data: result.booking }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
