import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// Creates a new fan account. Shared by the register Server Action and POST /api/register.
// Returns { user } or { error } (e.g. duplicate email).
export async function registerUser(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with this email already exists." } as const;

  // bcrypt adds a random salt and hashes 2^10 times. Only the hash is saved.
  const hashed = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: "USER" }, // new accounts are ALWAYS normal users
    select: { id: true, name: true, email: true, role: true, createdAt: true }, // no password in the answer
  });
  return { user } as const;
}
