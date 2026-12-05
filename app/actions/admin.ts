"use server";
// Admin-only Server Actions: booking status and user roles.
// EVERY action starts with requireAdmin(): the proxy already blocks /admin pages,
// but a Server Action can be called with a direct POST, so we must check again here.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { bookingStatusSchema, userRoleSchema, fieldErrors } from "@/lib/validations";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

async function requireAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

export async function updateBookingStatusAction(bookingId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await requireAdmin())) return { message: "Only admins can do this." };
  if (!isObjectId(bookingId)) return { message: "Booking not found." };

  const parsed = bookingStatusSchema.safeParse({ status: formData.get("status") });
  if (!parsed.success) return { message: "Invalid status.", errors: fieldErrors(parsed.error) };

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return { message: "Booking not found." };

  await prisma.booking.update({ where: { id: bookingId }, data: { status: parsed.data.status } });
  revalidatePath("/admin/bookings");
  return { ok: true, message: "Status updated." };
}

export async function updateUserRoleAction(userId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (!admin) return { message: "Only admins can do this." };
  if (!isObjectId(userId)) return { message: "User not found." };
  if (userId === admin.id) return { message: "You cannot change your own role (you would lock yourself out)." };

  const parsed = userRoleSchema.safeParse({ role: formData.get("role"), managedTeamId: formData.get("managedTeamId") ?? "" });
  if (!parsed.success) return { message: "Invalid data.", errors: fieldErrors(parsed.error) };

  const { role, managedTeamId } = parsed.data;
  if (role === "MANAGER" && !managedTeamId) return { message: "Choose the team this manager will manage." };

  await prisma.user.update({
    where: { id: userId },
    // Only managers keep a team; other roles have it removed
    data: { role, managedTeamId: role === "MANAGER" ? managedTeamId : null },
  });
  revalidatePath("/admin/users");
  return { ok: true, message: "Role updated." };
}
