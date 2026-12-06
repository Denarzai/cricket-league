import type { PlayerRole, Stand, MatchStatus, BookingStatus, Role } from "@prisma/client";

// The database stores enum values like "ALL_ROUNDER". These maps turn them
// into the labels people see on screen, e.g. "All-rounder".

export const playerRoleLabels: Record<PlayerRole, string> = {
  BATTER: "Batter",
  BOWLER: "Bowler",
  ALL_ROUNDER: "All-rounder",
  WICKETKEEPER: "Wicketkeeper",
};

export const standLabels: Record<Stand, string> = {
  GENERAL: "General",
  PREMIUM: "Premium",
  VIP: "VIP",
};

// Ticket price for each stand, in rupees. The server uses this to work out the total,
// so a user cannot send a fake cheaper price from the browser.
export const standPrices: Record<Stand, number> = {
  GENERAL: 800,
  PREMIUM: 2500,
  VIP: 6000,
};

export const matchStatusLabels: Record<MatchStatus, string> = {
  UPCOMING: "Upcoming",
  COMPLETED: "Completed",
};

export const bookingStatusLabels: Record<BookingStatus, string> = {
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
};

export const roleLabels: Record<Role, string> = {
  USER: "Fan",
  MANAGER: "Team Manager",
  ADMIN: "Admin",
};

// Fantasy XI rules (used by the client builder AND checked again on the server)
export const FANTASY_MAX_PLAYERS = 11;
export const FANTASY_BUDGET = 100;
