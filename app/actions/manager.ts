"use server";
// Bonus third role: TEAM MANAGER.
// A manager may edit ONLY the team stored in user.managedTeamId and its players.
// We never read the team id from the form for the team update — we take it from
// the database user, so a manager cannot edit another team by changing a hidden input.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { playerStatsSchema, teamInfoSchema, fieldErrors } from "@/lib/validations";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

async function requireManager() {
  const user = await getCurrentUser();
  if (!user || user.role !== "MANAGER" || !user.managedTeamId) return null;
  return user;
}

export async function updateTeamInfoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const manager = await requireManager();
  if (!manager) return { message: "Only a team manager can do this." };

  const parsed = teamInfoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  const team = await prisma.team.update({ where: { id: manager.managedTeamId! }, data: parsed.data });
  revalidatePath("/manager");
  revalidatePath(`/teams/${team.slug}`);
  return { ok: true, message: "Team details saved." };
}

export async function updatePlayerStatsAction(playerId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const manager = await requireManager();
  if (!manager) return { message: "Only a team manager can do this." };
  if (!isObjectId(playerId)) return { message: "Player not found." };

  // Ownership check: the player must be in the manager's own team
  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player || player.teamId !== manager.managedTeamId) {
    return { message: "You can only edit players in your own team." };
  }

  const parsed = playerStatsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  await prisma.player.update({ where: { id: playerId }, data: parsed.data });
  revalidatePath("/manager");
  revalidatePath(`/players/${player.slug}`);
  return { ok: true, message: `${player.name}'s stats saved.` };
}
