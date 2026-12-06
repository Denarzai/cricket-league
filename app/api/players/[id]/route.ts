import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiAuth, jsonError, readJson, serverError } from "@/lib/api";
import { playerStatsSchema, playerUpdateSchema, fieldErrors } from "@/lib/validations";
import { isObjectId } from "@/lib/utils";

// Dynamic route: [id] is a folder name, so /api/players/abc123 gives params.id = "abc123".
// In Next.js 16 `params` is a Promise and must be awaited.
type Ctx = { params: Promise<{ id: string }> };

// Accept either the database id or the slug ("virat-kohli")
function whereFor(id: string): Prisma.PlayerWhereUniqueInput {
  return isObjectId(id) ? { id } : { slug: id };
}

// GET /api/players/:id — Public. One player with team.
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const player = await prisma.player.findUnique({
      where: whereFor(id),
      include: { team: { select: { id: true, slug: true, name: true, shortName: true } } },
      omit: { fantasyTeamIds: true }, // internal field, left out of the answer
    });
    if (!player) return jsonError("Player not found.", 404);
    return NextResponse.json({ data: player });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/players/:id — ADMIN can change anything.
// MANAGER can change only the STATS of players in THEIR OWN team.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { user, error } = await apiAuth(["ADMIN", "MANAGER"]);
    if (error) return error;

    const { id } = await params;
    const player = await prisma.player.findUnique({ where: whereFor(id) });
    if (!player) return jsonError("Player not found.", 404);

    // Ownership check for managers: the player must belong to the team they manage
    if (user.role === "MANAGER" && player.teamId !== user.managedTeamId) {
      return jsonError("You can only edit players in your own team.", 403);
    }

    const body = await readJson(req);
    if (!body) return jsonError("Request body must be valid JSON.", 400);

    // Managers get the stricter schema (stats only); admins can send any player field
    const schema = user.role === "ADMIN" ? playerUpdateSchema : playerStatsSchema.partial().strict();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid player data.", 400, fieldErrors(parsed.error));
    if (Object.keys(parsed.data).length === 0) return jsonError("Nothing to update.", 400);

    const updated = await prisma.player.update({
      where: { id: player.id },
      data: parsed.data,
      select: { id: true, slug: true, name: true, role: true, runs: true, wickets: true, average: true, credits: true, teamId: true },
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/players/:id — ADMIN only.
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { error } = await apiAuth(["ADMIN"]);
    if (error) return error;

    const { id } = await params;
    const player = await prisma.player.findUnique({ where: whereFor(id), select: { id: true, fantasyTeamIds: true } });
    if (!player) return jsonError("Player not found.", 404);

    // Remove the player from any fantasy team first, so no fantasy team points to a missing player
    await prisma.$transaction([
      ...player.fantasyTeamIds.map((ftId) =>
        prisma.fantasyTeam.update({ where: { id: ftId }, data: { players: { disconnect: { id: player.id } } } })
      ),
      prisma.player.delete({ where: { id: player.id } }),
    ]);
    return NextResponse.json({ message: "Player deleted." });
  } catch (err) {
    return serverError(err);
  }
}
