import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiAuth, jsonError, readJson, serverError } from "@/lib/api";
import { playerQuerySchema, playerSchema, fieldErrors } from "@/lib/validations";

// Fields we send back for a player. Using `select` means we choose exactly
// what leaves the server.
const playerFields = {
  id: true, slug: true, name: true, role: true, age: true, battingStyle: true, bowlingStyle: true,
  matches: true, runs: true, highScore: true, average: true, strikeRate: true, wickets: true,
  economy: true, credits: true, image: true,
  team: { select: { id: true, slug: true, name: true, shortName: true } },
} satisfies Prisma.PlayerSelect;

// GET /api/players?q=virat&team=rcb&role=BATTER&sort=runs&page=1&limit=12
// Public. Search, filter, sort and paginate the player list.
export async function GET(req: NextRequest) {
  try {
    // Turn the query string into a plain object and validate it
    const parsed = playerQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsed.success) return jsonError("Invalid query parameters.", 400, fieldErrors(parsed.error));
    const { q, team, role, sort, page, limit } = parsed.data;

    // Build the WHERE part step by step, only adding filters that were sent
    const where: Prisma.PlayerWhereInput = {};
    if (q) where.name = { contains: q, mode: "insensitive" };
    if (role) where.role = role;
    if (team) where.team = { slug: team };

    const orderBy: Prisma.PlayerOrderByWithRelationInput =
      sort === "name" ? { name: "asc" } : { [sort]: "desc" };

    // Run the page query and the count at the same time
    const [players, total] = await Promise.all([
      prisma.player.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, select: playerFields }),
      prisma.player.count({ where }),
    ]);

    return NextResponse.json({
      data: players,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/players  — ADMIN only. Creates a player.
export async function POST(req: NextRequest) {
  try {
    const { error } = await apiAuth(["ADMIN"]);
    if (error) return error;

    const body = await readJson(req);
    if (!body) return jsonError("Request body must be valid JSON.", 400);

    const parsed = playerSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid player data.", 400, fieldErrors(parsed.error));

    const team = await prisma.team.findUnique({ where: { id: parsed.data.teamId } });
    if (!team) return jsonError("Team not found.", 404);

    // Make a URL-friendly slug from the name: "Shaheen Afridi" -> "shaheen-afridi"
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (await prisma.player.findUnique({ where: { slug } })) {
      return jsonError("A player with this name already exists.", 400);
    }

    const player = await prisma.player.create({
      data: { ...parsed.data, slug, image: "/players/default.svg" },
      select: playerFields,
    });
    return NextResponse.json({ data: player }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
