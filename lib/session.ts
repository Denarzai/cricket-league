import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Server-side helpers that every protected page and Server Action uses.
//
// Important idea: the session cookie only says WHO you are (your user id).
// We then read the user from the DATABASE to get the current role, so if an
// admin changes someone's role, it takes effect on their very next request.

// The only fields we ever load about the current user (no password hash!)
const safeUserFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  image: true,
  managedTeamId: true,
} as const;

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

// Returns the logged-in user, or null when logged out
export async function getCurrentUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id }, select: safeUserFields });
}

// For pages: logged out -> /login (with callbackUrl so they come back here)
export async function requireUser(callbackUrl = "/dashboard"): Promise<CurrentUser> {
  const session = await auth();
  const user = await getCurrentUser();
  if (!user) {
    // A cookie with no matching user means the account was deleted (or the DB was reseeded).
    // "expired=1" tells the proxy to delete that old cookie, otherwise the proxy would
    // see the cookie, think we are logged in and send us back here forever.
    const expired = session?.user?.id ? "&expired=1" : "";
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}${expired}`);
  }
  return user;
}

// For pages: wrong role -> /403
export async function requireRole(roles: Role[], callbackUrl?: string): Promise<CurrentUser> {
  const user = await requireUser(callbackUrl);
  if (!roles.includes(user.role)) redirect("/403");
  return user;
}
