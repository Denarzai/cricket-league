"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { bookingSchema, fieldErrors } from "@/lib/validations";
import { canAccessBooking, createBooking } from "@/lib/bookings";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

// Server Action #1: book tickets (CREATE). Called by the form on /tickets.
export async function bookTicketsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // 1. Who is calling? Checked HERE on the server — hiding the button is not security.
  const user = await getCurrentUser();
  if (!user) return { message: "Please log in to book tickets." };

  // 2. Validate every field again on the server
  const parsed = bookingSchema.safeParse({
    ...Object.fromEntries(formData),
  });
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };
  if (formData.get("agree") !== "on") return { message: "Please fix the errors below.", errors: { agree: "You must accept the stadium rules." } };

  // 3. Save. The total price is calculated on the server inside createBooking.
  const result = await createBooking(user, parsed.data);
  if ("error" in result) return { message: result.error };

  // 4. Refresh the cached dashboard page and open the new booking
  revalidatePath("/dashboard");
  redirect(`/dashboard/bookings/${result.booking.id}?new=1`);
}

// Server Action #2: cancel a booking (UPDATE). Called by a button on the booking page.
export async function cancelBookingAction(bookingId: string): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please log in." };
  if (!isObjectId(bookingId)) return { message: "Booking not found." };

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  // Ownership check: you can only cancel YOUR booking (admins can cancel any)
  if (!booking || !canAccessBooking(user, booking)) return { message: "Booking not found." };
  if (booking.status === "CANCELLED") return { message: "This booking is already cancelled." };

  await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/bookings/${bookingId}`);
  return { ok: true, message: "Booking cancelled." };
}
