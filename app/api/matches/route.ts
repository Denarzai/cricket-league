import { NextRequest, NextResponse } from "next/server";
import type { MatchStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, serverError } from "@/lib/api";

// GET /api/matches?status=UPCOMING — Public. Fixtures and results.
export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get("status");
    if (status && status !== "UPCOMING" && status !== "COMPLETED") {
      return jsonError("status must be UPCOMING or COMPLETED.", 400);
    }
    const matches = await prisma.match.findMany({
      where: status ? { status: status as MatchStatus } : {},
      orderBy: { matchNo: "asc" },
      include: {
        homeTeam: { select: { slug: true, name: true, shortName: true } },
        awayTeam: { select: { slug: true, name: true, shortName: true } },
        winner: { select: { slug: true, name: true } },
      },
    });
    return NextResponse.json({ data: matches });
  } catch (err) {
    return serverError(err);
  }
}
