import type { NextAuthConfig } from "next-auth";
import type { AppRole } from "@/lib/roles";

// The part of our Auth.js setup that does NOT touch the database.
// proxy.ts imports only this file, so the proxy stays small and fast.
// auth.ts adds the providers (Credentials + GitHub), which need Prisma and bcrypt.

export const authConfig = {
  // Our own login page instead of the Auth.js default one
  pages: { signIn: "/login" },

  // JWT strategy: the session lives in a signed, encrypted cookie (no Session table).
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days

  // Needed when running behind Vercel / localhost without setting AUTH_URL
  trustHost: true,

  providers: [], // added in auth.ts

  callbacks: {
    // Copy our extra fields from the JWT into the session object that pages read
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.role) session.user.role = token.role as AppRole;
      return session;
    },
  },
} satisfies NextAuthConfig;
