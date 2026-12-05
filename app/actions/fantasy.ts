"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { fantasySchema, fieldErrors } from "@/lib/validations";
import { FANTASY_BUDGET } from "@/lib/labels";
import { isObjectId } from "@/lib/utils";
import type { FormState } from "@/lib/form";

// Server Action #3: save a Fantasy XI (CREATE with a many-to-many relation).
// The builder is a Client Component, so it calls this function directly with plain values.
export async function saveFantasyTeamAction(name: string, playerIds: string[]): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please log in to save your team." };

  const parsed = fantasySchema.safeParse({ name, playerIds });
  if (!parsed.success) return { message: Object.values(fieldErrors(parsed.error))[0] };

  // No player twice
  const unique = new Set(parsed.data.playerIds);
  if (unique.size !== parsed.data.playerIds.length) return { message: "A player can only be picked once." };

  // Re-check the budget with prices FROM THE DATABASE (the browser could send fake prices)
  const players = await prisma.player.findMany({ where: { id: { in: parsed.data.playerIds } }, select: { id: true, credits: true } });
  if (players.length !== 11) return { message: "Some of the picked players no longer exist." };
  const credits = players.reduce((sum, p) => sum + p.credits, 0);
  if (credits > FANTASY_BUDGET) return { message: `Your team costs ${credits} credits. The budget is ${FANTASY_BUDGET}.` };

  await prisma.fantasyTeam.create({
    data: {
      name: parsed.data.name,
      credits,
      userId: user.id,
      // connect = link to existing players (fills playerIds on both sides)
      players: { connect: parsed.data.playerIds.map((id) => ({ id })) },
    },
  });
  revalidatePath("/dashboard");
  return { ok: true, message: `“${parsed.data.name}” saved with ${credits} credits.` };
}

// Server Action #4: delete one of MY fantasy teams (DELETE)
export async function deleteFantasyTeamAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;

  // Ownership check: look for the team with BOTH this id AND my user id
  const team = await prisma.fantasyTeam.findFirst({ where: { id, userId: user.id } });
  if (!team) return;
  await prisma.$transaction([
    // unlink the players first, then delete the team
    prisma.fantasyTeam.update({ where: { id }, data: { players: { set: [] } } }),
    prisma.fantasyTeam.delete({ where: { id } }),
  ]);
  revalidatePath("/dashboard");
}
