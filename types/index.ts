// Shared TypeScript types.
// In A3 we wrote these interfaces by hand. Now Prisma generates the model
// types from prisma/schema.prisma, so we re-export them from here and add
// a few "with relations" types for data loaded together with `include`.

import type { Prisma } from "@prisma/client";

export type { Team, Player, Match, Booking, FantasyTeam, User, Role, PlayerRole, MatchStatus, Stand, BookingStatus } from "@prisma/client";

// A match loaded together with its two teams (and the winner)
export type MatchWithTeams = Prisma.MatchGetPayload<{
  include: { homeTeam: true; awayTeam: true };
}>;

// A player loaded together with the team he plays for
export type PlayerWithTeam = Prisma.PlayerGetPayload<{ include: { team: true } }>;

// One row of the points table (worked out from the completed matches)
export interface PointsRow {
  team: Prisma.TeamGetPayload<object>;
  played: number;
  won: number;
  lost: number;
  points: number;
}
