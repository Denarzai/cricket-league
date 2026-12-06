"use server";
// Admin Server Actions for matches: add a fixture, enter a result, delete.
// Entering a result changes the points table automatically, because the table
// is calculated from the COMPLETED matches every time it is shown.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { matchResultSchema, matchSchema, fieldErrors } from "@/lib/validations";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

async function isAdmin() {
  return (await getCurrentUser())?.role === "ADMIN";
}

function refresh() {
  revalidatePath("/admin/matches");
  revalidatePath("/fixtures");
  revalidatePath("/points-table");
  revalidatePath("/");
}

export async function createMatchAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { message: "Only admins can add matches." };

  const parsed = matchSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  const { date, ...rest } = parsed.data;
  if (await prisma.match.findUnique({ where: { matchNo: rest.matchNo } })) {
    return { message: `Match number ${rest.matchNo} already exists.` };
  }

  await prisma.match.create({ data: { ...rest, date: new Date(date + "T00:00:00Z"), status: "UPCOMING" } });
  refresh();
  return { ok: true, message: `Match ${rest.matchNo} added.` };
}

export async function updateMatchResultAction(matchId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { message: "Only admins can enter results." };
  if (!isObjectId(matchId)) return { message: "Match not found." };

  const parsed = matchResultSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) return { message: "Match not found." };
  // The winner must be one of the two teams that played
  if (parsed.data.winnerId !== match.homeTeamId && parsed.data.winnerId !== match.awayTeamId) {
    return { message: "The winner must be one of the two teams in this match." };
  }

  await prisma.match.update({ where: { id: matchId }, data: { ...parsed.data, status: "COMPLETED" } });
  refresh();
  return { ok: true, message: "Result saved. The points table is updated." };
}

export async function deleteMatchAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;
  // Bookings of this match are deleted too (onDelete: Cascade in the schema)
  await prisma.booking.deleteMany({ where: { matchId: id } });
  await prisma.match.delete({ where: { id } }).catch(() => null);
  refresh();
}
