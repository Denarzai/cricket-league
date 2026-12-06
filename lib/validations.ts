import { z } from "zod";

// All input checks live here, written once with Zod and used by BOTH the
// Route Handlers (app/api) and the Server Actions (app/actions).
// Rule: never trust the browser. Even if the form checks something, the server checks it again.

// ---------- Auth ----------

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters.").max(50, "Name is too long."),
    email: z.string().trim().toLowerCase().min(1, "Email is required.").email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Password needs at least one capital letter.")
      .regex(/[0-9]/, "Password needs at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  // A check that needs two fields at once
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Email is required.").email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

// ---------- Players (our main entity) ----------

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");

export const playerSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters.").max(60),
  teamId: z.string().regex(/^[a-f\d]{24}$/i, "Please choose a team."),
  role: z.enum(["BATTER", "BOWLER", "ALL_ROUNDER", "WICKETKEEPER"], { message: "Choose a valid role." }),
  age: z.coerce.number().int().min(15, "Age must be 15 or more.").max(50, "Age must be 50 or less."),
  battingStyle: z.string().trim().min(3, "Batting style is required.").max(40),
  bowlingStyle: z.string().trim().min(2, "Bowling style is required (write None if he does not bowl).").max(40),
  matches: z.coerce.number().int().min(0).max(300),
  runs: z.coerce.number().int().min(0).max(20000),
  highScore: z.coerce.number().int().min(0).max(400),
  average: z.coerce.number().min(0).max(200),
  strikeRate: z.coerce.number().min(0).max(400),
  wickets: z.coerce.number().int().min(0).max(1000),
  economy: z.coerce.number().min(0).max(36),
  credits: z.coerce.number().min(5, "Credits must be between 5 and 12.").max(12, "Credits must be between 5 and 12."),
});

// For PATCH every field is optional, but whatever is sent must still be valid
export const playerUpdateSchema = playerSchema.partial();

// Only the numbers a team manager is allowed to change
export const playerStatsSchema = playerSchema.pick({
  matches: true,
  runs: true,
  highScore: true,
  average: true,
  strikeRate: true,
  wickets: true,
  economy: true,
});

// Query string of GET /api/players?q=virat&team=rcb&role=BATTER&page=1&limit=10
export const playerQuerySchema = z.object({
  q: z.string().trim().max(50).optional(),
  team: z.string().trim().max(10).optional(), // team slug, e.g. "rcb"
  role: z.enum(["BATTER", "BOWLER", "ALL_ROUNDER", "WICKETKEEPER"]).optional(),
  sort: z.enum(["name", "runs", "wickets", "average", "credits"]).default("name"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ---------- Bookings ----------

export const bookingSchema = z.object({
  fullName: z.string().trim().min(3, "Please enter your full name (at least 3 letters).").max(60),
  email: z.string().trim().toLowerCase().email("Please enter a valid email, e.g. rahul@gmail.com."),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Phone must be a 10-digit Indian mobile number, e.g. 9876543210."),
  matchId: objectId.or(z.literal("")).refine((v) => v !== "", "Please choose a match."),
  stand: z.enum(["GENERAL", "PREMIUM", "VIP"], { message: "Please choose a stand." }),
  quantity: z.coerce.number().int("Tickets must be a whole number.").min(1, "You can book between 1 and 10 tickets.").max(10, "You can book between 1 and 10 tickets."),
});

export const bookingStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED"], { message: "Status must be CONFIRMED or CANCELLED." }),
});

// ---------- Fantasy XI ----------

export const fantasySchema = z.object({
  name: z.string().trim().min(3, "Team name must be at least 3 characters.").max(40, "Team name is too long."),
  playerIds: z.array(objectId).length(11, "Pick exactly 11 players."),
});

// ---------- Matches (admin) ----------

export const matchSchema = z
  .object({
    matchNo: z.coerce.number().int().min(1, "Match number must be 1 or more.").max(200),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
    time: z.string().trim().min(4, "Please enter a time, e.g. 7:30 PM.").max(10),
    venue: z.string().trim().min(3, "Please enter the venue.").max(100),
    homeTeamId: z.string().regex(/^[a-f\d]{24}$/i, "Please choose the home team."),
    awayTeamId: z.string().regex(/^[a-f\d]{24}$/i, "Please choose the away team."),
  })
  .refine((d) => d.homeTeamId !== d.awayTeamId, { message: "A team cannot play itself.", path: ["awayTeamId"] });

export const matchResultSchema = z.object({
  homeScore: z.string().trim().regex(/^\d{1,3}\/\d{1,2} \(\d{1,2}(\.\d)?\)$/, "Score must look like 176/8 (20)."),
  awayScore: z.string().trim().regex(/^\d{1,3}\/\d{1,2} \(\d{1,2}(\.\d)?\)$/, "Score must look like 179/4 (19.1)."),
  winnerId: objectId,
  result: z.string().trim().min(5, "Describe the result, e.g. CSK won by 6 wickets.").max(100),
});

// ---------- Teams (manager / admin) ----------

export const teamInfoSchema = z.object({
  captain: z.string().trim().min(3, "Captain name is required.").max(50),
  coach: z.string().trim().min(3, "Coach name is required.").max(50),
  homeGround: z.string().trim().min(3, "Home ground is required.").max(80),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(300),
});

// ---------- Users (admin) ----------

export const userRoleSchema = z.object({
  role: z.enum(["USER", "MANAGER", "ADMIN"]),
  managedTeamId: objectId.or(z.literal("")).optional(),
});

// Turns Zod's error into { fieldName: "first message" } for showing under each input
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
