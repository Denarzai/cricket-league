import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { authConfig } from "./auth.config";

// Full Auth.js setup. It exports:
//   handlers -> GET/POST for app/api/auth/[...nextauth]/route.ts
//   auth     -> read the session in Server Components, Route Handlers and Server Actions
//   signIn / signOut -> used by our login and logout Server Actions

// GitHub login is a bonus. We only switch it on when its keys are in .env,
// so the app still works for someone who has not set it up.
export const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    // 1. Email + password
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        // Validate the shape first (empty fields, bad email)
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        // No such user, or a GitHub-only user who has no password
        if (!user || !user.password) return null;

        // bcrypt hashes the typed password with the salt stored inside the hash and compares
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return null; // returning null makes Auth.js throw "CredentialsSignin"

        // Only safe fields go into the token. NEVER the password hash.
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
    // 2. GitHub OAuth (bonus)
    ...(githubEnabled ? [GitHub] : []),
  ],
  callbacks: {
    ...authConfig.callbacks,

    // Runs after a provider says "yes". For GitHub we create or find the user in OUR database.
    async signIn({ user, account }) {
      if (account?.provider === "github") {
        if (!user.email) return false; // GitHub account without a public/verified email
        await prisma.user.upsert({
          where: { email: user.email.toLowerCase() },
          update: {}, // existing user: keep their role
          create: {
            email: user.email.toLowerCase(),
            name: user.name ?? "GitHub user",
            image: user.image,
            role: "USER", // every new OAuth user starts as a normal fan
          },
        });
      }
      return true;
    },

    // Runs when the JWT is created (login) and every time it is read.
    // `user` is only present right after login, so we fill the token once.
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "github") {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email!.toLowerCase() },
            select: { id: true, role: true },
          });
          token.id = dbUser?.id;
          token.role = dbUser?.role;
        } else {
          token.id = user.id;
          token.role = user.role;
        }
      }
      return token;
    },
  },
});
