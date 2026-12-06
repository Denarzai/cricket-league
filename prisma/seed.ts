// Seed script: fills an empty database with starter data.
// Run with: npx prisma db seed   (package.json -> "prisma": { "seed": "tsx prisma/seed.ts" })
//
// It creates: 4 test users (admin, manager, 2 fans), 10 teams, 40 players,
// 20 matches, 4 bookings and 2 fantasy teams. That is well over 20 records.

import { PrismaClient, PlayerRole, Stand } from "@prisma/client";
import bcrypt from "bcryptjs";
import { teams } from "./seed-data/teams";
import { players } from "./seed-data/players";
import { matches } from "./seed-data/matches";

const prisma = new PrismaClient();

// The seed data uses the A3 labels ("All-rounder"); the database uses enum values.
const playerRoleMap: Record<string, PlayerRole> = {
  Batter: "BATTER",
  Bowler: "BOWLER",
  "All-rounder": "ALL_ROUNDER",
  Wicketkeeper: "WICKETKEEPER",
};

const standPrices: Record<Stand, number> = { GENERAL: 800, PREMIUM: 2500, VIP: 6000 };

async function main() {
  // 1. Start from an empty database, deleting children before parents
  await prisma.booking.deleteMany();
  await prisma.fantasyTeam.deleteMany();
  await prisma.user.deleteMany();
  await prisma.match.deleteMany();
  await prisma.player.deleteMany();
  await prisma.team.deleteMany();

  // 2. Teams. We remember slug -> database id so players and matches can link to them.
  const teamIdBySlug = new Map<string, string>();
  for (const t of teams) {
    const { id: slug, ...rest } = t;
    const created = await prisma.team.create({ data: { slug, ...rest } });
    teamIdBySlug.set(slug, created.id);
  }

  // 3. Players
  const playerIdBySlug = new Map<string, string>();
  for (const p of players) {
    const { id: slug, teamId, role, ...stats } = p;
    const created = await prisma.player.create({
      data: { slug, ...stats, role: playerRoleMap[role], teamId: teamIdBySlug.get(teamId)! },
    });
    playerIdBySlug.set(slug, created.id);
  }

  // 4. Matches
  const matchIds: string[] = [];
  for (const m of matches) {
    const created = await prisma.match.create({
      data: {
        matchNo: m.matchNo,
        date: new Date(m.date + "T00:00:00Z"),
        time: m.time,
        venue: m.venue,
        status: m.status === "Completed" ? "COMPLETED" : "UPCOMING",
        homeScore: m.homeScore,
        awayScore: m.awayScore,
        result: m.result,
        homeTeamId: teamIdBySlug.get(m.homeTeamId)!,
        awayTeamId: teamIdBySlug.get(m.awayTeamId)!,
        winnerId: m.winnerId ? teamIdBySlug.get(m.winnerId) : undefined,
      },
    });
    if (m.status === "Upcoming") matchIds.push(created.id);
  }

  // 5. Users. Passwords are hashed with bcrypt (10 salt rounds) — never stored as plain text.
  const hash = (plain: string) => bcrypt.hash(plain, 10);

  await prisma.user.create({
    data: { name: "League Admin", email: "admin@test.com", password: await hash("Admin@123"), role: "ADMIN" },
  });
  await prisma.user.create({
    data: {
      name: "MI Team Manager",
      email: "manager@test.com",
      password: await hash("Manager@123"),
      role: "MANAGER",
      managedTeamId: teamIdBySlug.get("mi"),
    },
  });
  const fan = await prisma.user.create({
    data: { name: "Rahul Fan", email: "user@test.com", password: await hash("User@123"), role: "USER" },
  });
  const fan2 = await prisma.user.create({
    data: { name: "Priya Fan", email: "user2@test.com", password: await hash("User@123"), role: "USER" },
  });

  // 6. A few bookings for both fans (used to demo ownership checks)
  const bookings = [
    { user: fan, matchId: matchIds[0], stand: "PREMIUM" as Stand, quantity: 2 },
    { user: fan, matchId: matchIds[2], stand: "GENERAL" as Stand, quantity: 4 },
    { user: fan2, matchId: matchIds[0], stand: "VIP" as Stand, quantity: 1 },
    { user: fan2, matchId: matchIds[1], stand: "GENERAL" as Stand, quantity: 3 },
  ];
  for (const b of bookings) {
    await prisma.booking.create({
      data: {
        fullName: b.user.name,
        email: b.user.email,
        phone: "9876543210",
        stand: b.stand,
        quantity: b.quantity,
        total: standPrices[b.stand] * b.quantity,
        userId: b.user.id,
        matchId: b.matchId,
      },
    });
  }

  // 7. One saved Fantasy XI for each fan (many-to-many: connect 11 players)
  const xi = (slugs: string[]) => slugs.map((s) => ({ id: playerIdBySlug.get(s)! }));
  const creditsOf = (slugs: string[]) =>
    slugs.reduce((sum, s) => sum + players.find((p) => p.id === s)!.credits, 0);

  const xi1 = ["rohit-sharma", "ms-dhoni", "virat-kohli", "rinku-singh", "dhruv-jurel", "rashid-khan",
    "pat-cummins", "noor-ahmad", "kuldeep-yadav", "yuzvendra-chahal", "axar-patel"];
  const xi2 = ["ajinkya-rahane", "abhishek-sharma", "tristan-stubbs", "nicholas-pooran", "riyan-parag", "sunil-narine",
    "hardik-pandya", "jofra-archer", "arshdeep-singh", "varun-chakravarthy", "mohammed-shami"];

  await prisma.fantasyTeam.create({
    data: { name: "Rahul's Royals", credits: creditsOf(xi1), userId: fan.id, players: { connect: xi(xi1) } },
  });
  await prisma.fantasyTeam.create({
    data: { name: "Priya's Power Hitters", credits: creditsOf(xi2), userId: fan2.id, players: { connect: xi(xi2) } },
  });

  console.log(`Seeded ${teams.length} teams, ${players.length} players, ${matches.length} matches, 4 users, 4 bookings, 2 fantasy teams.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
