import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serverError } from "@/lib/api";

// GET /api/teams — Public. All teams with how many players each has.
export async function GET() {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true, slug: true, name: true, shortName: true, city: true, captain: true, coach: true,
        homeGround: true, color: true, logo: true,
        _count: { select: { players: true } },
      },
    });
    return NextResponse.json({ data: teams });
  } catch (err) {
    return serverError(err);
  }
}
