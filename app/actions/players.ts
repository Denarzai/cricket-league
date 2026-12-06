"use server";
// Admin Server Actions for players (the main entity): create, update, delete.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { playerSchema, fieldErrors } from "@/lib/validations";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

async function isAdmin() {
  return (await getCurrentUser())?.role === "ADMIN";
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function createPlayerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { message: "Only admins can add players." };

  const parsed = playerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  const slug = slugify(parsed.data.name);
  if (await prisma.player.findUnique({ where: { slug } })) return { message: "A player with this name already exists." };
  if (!(await prisma.team.findUnique({ where: { id: parsed.data.teamId } }))) return { message: "Team not found." };

  await prisma.player.create({ data: { ...parsed.data, slug, image: "/players/default.svg" } });
  revalidatePath("/admin/players");
  revalidatePath("/players");
  return { ok: true, message: `${parsed.data.name} was added.` };
}

export async function updatePlayerAction(playerId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { message: "Only admins can edit players." };
  if (!isObjectId(playerId)) return { message: "Player not found." };

  const parsed = playerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error) };

  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player) return { message: "Player not found." };

  await prisma.player.update({ where: { id: playerId }, data: parsed.data });
  revalidatePath("/admin/players");
  revalidatePath(`/players/${player.slug}`);
  return { ok: true, message: "Player updated." };
}

export async function deletePlayerAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;

  const player = await prisma.player.findUnique({ where: { id }, select: { id: true, fantasyTeamIds: true } });
  if (!player) return;

  // Unlink from fantasy teams first, then delete (same as DELETE /api/players/:id)
  await prisma.$transaction([
    ...player.fantasyTeamIds.map((ftId) =>
      prisma.fantasyTeam.update({ where: { id: ftId }, data: { players: { disconnect: { id } } } })
    ),
    prisma.player.delete({ where: { id } }),
  ]);
  revalidatePath("/admin/players");
  redirect("/admin/players");
}
