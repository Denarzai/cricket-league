import type { Metadata } from "next";
import { getTeams } from "@/lib/queries";
import PageHeader from "@/components/PageHeader";
import TeamCard from "@/components/TeamCard";

export const metadata: Metadata = {
  title: "Teams",
  description: "All 10 teams of the Indian Premier League.",
};

// Server Component: reads the teams from the database.
export default async function TeamsPage() {
  const teams = await getTeams();
  return (
    <div>
      <PageHeader title="Teams" subtitle="Ten teams, one trophy. Click a team to see its squad and matches." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>
    </div>
  );
}
