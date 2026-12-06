import type { Metadata } from "next";
import { getPlayers, getTeams } from "@/lib/queries";
import PageHeader from "@/components/PageHeader";
import PlayersExplorer from "@/components/PlayersExplorer";

export const metadata: Metadata = {
  title: "Players",
  description: "Search, filter and sort all IPL players.",
};

// This page is a Server Component. It reads the players from the database and passes them
// as props to PlayersExplorer, a Client Component that does the instant search/filter/sort.
// (The same search also exists as an API: GET /api/players?q=...&team=...&role=...)
export default async function PlayersPage() {
  const [players, teams] = await Promise.all([getPlayers(), getTeams()]);
  return (
    <div>
      <PageHeader
        title="Players"
        subtitle="Search by name, filter by team or role, and sort by runs, wickets or average."
      />
      <PlayersExplorer players={players} teams={teams} />
    </div>
  );
}
