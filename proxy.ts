import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { dashboardPathFor } from "@/lib/roles";

// proxy.ts (called "middleware" before Next.js 16) runs BEFORE a page is rendered.
// It is our FIRST line of defence: it reads the login cookie and redirects early.
// It is NOT the only check — every page, Server Action and Route Handler checks
// the session and role again on the server, because the proxy can be skipped
// (e.g. it does not run for /api routes in our matcher).

// We build Auth.js from the database-free config, so the proxy never loads Prisma.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user; // undefined when logged out
  const isLoggedIn = Boolean(user);

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/admin") || pathname.startsWith("/manager");

  // 1. Logged-out user opening a protected page -> /login?callbackUrl=<the page they wanted>
  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // 2a. The cookie belongs to a user who no longer exists (see requireUser in lib/session.ts):
  //     delete the old login cookie and show the login page instead of redirecting.
  if (isAuthPage && req.nextUrl.searchParams.get("expired") === "1") {
    const res = NextResponse.next();
    for (const { name } of req.cookies.getAll()) {
      if (name.startsWith("authjs.session-token") || name.startsWith("__Secure-authjs.session-token")) {
        res.cookies.delete(name);
      }
    }
    return res;
  }

  // 2b. Logged-in user opening /login or /register -> send them to their own dashboard
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL(dashboardPathFor(user?.role), req.nextUrl.origin));
  }

  // 3. Role checks: only ADMIN may open /admin, only MANAGER (or ADMIN) may open /manager
  if (pathname.startsWith("/admin") && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/403", req.nextUrl.origin));
  }
  if (pathname.startsWith("/manager") && user?.role !== "MANAGER" && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/403", req.nextUrl.origin));
  }

  // Otherwise let the request continue
  return NextResponse.next();
});

// The matcher says which URLs the proxy runs on. Everything else skips it.
export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/manager/:path*", "/login", "/register"],
};
