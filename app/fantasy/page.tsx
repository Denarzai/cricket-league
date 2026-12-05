import type { Metadata } from "next";
import { getPlayers, getTeams } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import PageHeader from "@/components/PageHeader";
import FantasyTeamBuilder from "@/components/FantasyTeamBuilder";

export const metadata: Metadata = {
  title: "Fantasy XI",
  description: "Pick 11 players within 100 credits and build your own fantasy team.",
};

// Server Component page: loads players and teams from the database and renders
// the Client Component FantasyTeamBuilder. Anyone can build a team; saving needs login.
export default async function FantasyPage() {
  const [players, teams, user] = await Promise.all([getPlayers(), getTeams(), getCurrentUser()]);
  return (
    <div>
      <PageHeader
        title="Fantasy XI"
        subtitle="Pick exactly 11 players. You have 100 credits to spend. Give your team a name and save it to your account."
      />
      <FantasyTeamBuilder players={players} teams={teams} isLoggedIn={Boolean(user)} />
    </div>
  );
}
