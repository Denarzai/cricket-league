import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { getCurrentUser, type CurrentUser } from "@/lib/session";

// Helpers shared by all Route Handlers in app/api, so every endpoint answers
// errors in the SAME shape:   { "error": "Player not found" }

export function jsonError(message: string, status: number, details?: Record<string, string>) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

// Checks login and role for an API request.
// Returns either the user, or a ready-made 401/403 response to send back.
//   401 Unauthorized = you are not logged in
//   403 Forbidden    = you are logged in, but not allowed to do this
export async function apiAuth(
  roles?: Role[]
): Promise<{ user: CurrentUser; error?: never } | { user?: never; error: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError("You must be logged in.", 401) };
  if (roles && !roles.includes(user.role)) {
    return { error: jsonError("You do not have permission to do this.", 403) };
  }
  return { user };
}

// Used in every catch block: log the real error on the server, but send the
// client only a friendly message (no stack traces leak to users).
export function serverError(err: unknown) {
  console.error("[api]", err);
  return jsonError("Something went wrong on the server. Please try again.", 500);
}

// Reads a JSON body safely. Bad JSON -> null (the caller answers 400).
export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
