import { prisma } from "@/lib/prisma";
import { getPointsTable } from "@/lib/queries";
import { playerRoleLabels } from "@/lib/labels";
import { formatDate } from "@/lib/utils";

// Builds a short text summary of OUR database for the AI chatbot.
// The model only knows what we put in here, so its answers are based on
// our league data (this is called "grounding"), not on random internet facts.
export async function buildLeagueContext(): Promise<string> {
  const [table, players, upcoming, results] = await Promise.all([
    getPointsTable(),
    prisma.player.findMany({ include: { team: { select: { shortName: true } } }, orderBy: { runs: "desc" } }),
    prisma.match.findMany({ where: { status: "UPCOMING" }, include: { homeTeam: true, awayTeam: true }, orderBy: { matchNo: "asc" } }),
    prisma.match.findMany({ where: { status: "COMPLETED" }, include: { homeTeam: true, awayTeam: true }, orderBy: { matchNo: "desc" }, take: 10 }),
  ]);

  const tableText = table
    .map((r, i) => `${i + 1}. ${r.team.name} (${r.team.shortName}) P${r.played} W${r.won} L${r.lost} Pts${r.points}; captain ${r.team.captain}, coach ${r.team.coach}, home ${r.team.homeGround}`)
    .join("\n");

  const playersText = players
    .map((p) => `${p.name} (${p.team.shortName}, ${playerRoleLabels[p.role]}): ${p.matches} matches, ${p.runs} runs, HS ${p.highScore}, avg ${p.average}, SR ${p.strikeRate}, ${p.wickets} wkts, econ ${p.economy || "-"}, ${p.credits} fantasy credits`)
    .join("\n");

  const upcomingText = upcoming
    .map((m) => `Match ${m.matchNo}: ${m.homeTeam.name} vs ${m.awayTeam.name}, ${formatDate(m.date)} ${m.time}, ${m.venue}`)
    .join("\n");

  const resultsText = results
    .map((m) => `Match ${m.matchNo}: ${m.homeTeam.shortName} ${m.homeScore} vs ${m.awayTeam.shortName} ${m.awayScore} — ${m.result}`)
    .join("\n");

  return `POINTS TABLE\n${tableText}\n\nPLAYERS (sorted by runs)\n${playersText}\n\nUPCOMING MATCHES\n${upcomingText}\n\nRECENT RESULTS\n${resultsText}\n\nTICKET PRICES: General ₹800, Premium ₹2500, VIP ₹6000 (max 10 per booking).\nFANTASY RULES: exactly 11 players, budget 100 credits.`;
}
