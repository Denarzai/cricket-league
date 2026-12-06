import { prisma } from "@/lib/prisma";
import type { PointsRow } from "@/types";

// Read-only database queries used by the public Server Component pages.
// Keeping them in one file means each page stays short and easy to read.

// ---------- Teams ----------

export function getTeams() {
  return prisma.team.findMany({ orderBy: { name: "asc" } });
}

export function getTeamBySlug(slug: string) {
  return prisma.team.findUnique({
    where: { slug },
    include: { players: { orderBy: { name: "asc" } } },
  });
}

// ---------- Players ----------

export function getPlayers() {
  return prisma.player.findMany({ orderBy: { name: "asc" } });
}

export function getPlayerBySlug(slug: string) {
  return prisma.player.findUnique({ where: { slug }, include: { team: true } });
}

// Top 3 by runs or wickets, for the Orange/Purple Cap cards
export function getTopPlayers(stat: "runs" | "wickets" | "credits", take = 3) {
  return prisma.player.findMany({ orderBy: { [stat]: "desc" }, take });
}

// ---------- Matches ----------

const withTeams = { homeTeam: true, awayTeam: true } as const;

export function getUpcomingMatches() {
  return prisma.match.findMany({ where: { status: "UPCOMING" }, include: withTeams, orderBy: { matchNo: "asc" } });
}

export function getCompletedMatches() {
  return prisma.match.findMany({ where: { status: "COMPLETED" }, include: withTeams, orderBy: { matchNo: "desc" } });
}

export function getMatchesByTeam(teamId: string) {
  return prisma.match.findMany({
    where: { OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }] },
    include: withTeams,
    orderBy: { matchNo: "asc" },
  });
}

// ---------- Points table ----------

// Built from the completed matches in the database. A win gives 2 points.
// Same logic as A3, but the matches now come from MongoDB, so when an admin
// enters a result the table updates by itself.
export async function getPointsTable(): Promise<PointsRow[]> {
  const [teams, completed] = await Promise.all([
    prisma.team.findMany(),
    prisma.match.findMany({ where: { status: "COMPLETED" }, select: { homeTeamId: true, awayTeamId: true, winnerId: true } }),
  ]);

  const rows = teams.map((team) => {
    const played = completed.filter((m) => m.homeTeamId === team.id || m.awayTeamId === team.id).length;
    const won = completed.filter((m) => m.winnerId === team.id).length;
    return { team, played, won, lost: played - won, points: won * 2 };
  });

  // Highest points first; equal points -> by name
  return rows.sort((a, b) => b.points - a.points || a.team.name.localeCompare(b.team.name));
}
