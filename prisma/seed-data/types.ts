// Shapes of the starter data that prisma/seed.ts copies into MongoDB.
// These were the Assignment 3 mock-data types. The app itself now reads
// everything from the database, so only the seed script uses them.

export interface SeedTeam {
  id: string; // becomes Team.slug, e.g. "mi" -> /teams/mi
  name: string;
  shortName: string;
  city: string;
  captain: string;
  coach: string;
  founded: number;
  homeGround: string;
  color: string;
  logo: string;
  description: string;
}

export interface SeedPlayer {
  id: string; // becomes Player.slug, e.g. "virat-kohli"
  name: string;
  teamId: string; // slug of the team
  role: "Batter" | "Bowler" | "All-rounder" | "Wicketkeeper";
  age: number;
  battingStyle: string;
  bowlingStyle: string;
  matches: number;
  runs: number;
  highScore: number;
  average: number;
  strikeRate: number;
  wickets: number;
  economy: number;
  credits: number;
  image: string;
}

export interface SeedMatch {
  id: string;
  matchNo: number;
  date: string;
  time: string;
  venue: string;
  homeTeamId: string;
  awayTeamId: string;
  status: "Completed" | "Upcoming";
  homeScore?: string;
  awayScore?: string;
  winnerId?: string;
  result?: string;
}
