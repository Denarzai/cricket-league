"use client";
// Client Component because:
// 1. useState  -> remembers if the mobile menu is open or closed
// 2. onClick   -> the menu button reacts to clicks
// 3. usePathname -> reads the current URL in the browser to highlight the active link
// The layout (a Server Component) reads the session and passes the logged-in user as a prop.

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TeamStripe from "./TeamStripe";
import { logoutAction } from "@/app/actions/auth";
import { dashboardPathFor, type AppRole } from "@/lib/roles";

interface NavbarProps {
  siteName: string;
  user: { name: string; role: AppRole } | null; // null = logged out
}

const links = [
  { href: "/", label: "Home" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/fixtures", label: "Fixtures" },
  { href: "/points-table", label: "Points Table" },
  { href: "/fantasy", label: "Fantasy XI" },
  { href: "/tickets", label: "Tickets" },
];

export default function Navbar({ siteName, user }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // "/players/virat-kohli" should still highlight "Players"
  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-20 bg-night text-white shadow-lg shadow-night/20">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* "group" lets the ball react when the whole link is hovered (group-hover:) */}
        <Link href="/" className="group flex items-center gap-2">
          {/* A small red cricket ball as our logo. It spins once when you hover the logo. */}
          <span className="relative h-7 w-7 rounded-full bg-ball shadow-inner transition-transform duration-700 motion-safe:group-hover:rotate-[360deg]">
            <span className="absolute inset-y-1 left-1/2 w-0 -translate-x-1/2 border-l-2 border-dashed border-white/80" />
          </span>
          <span className="font-display text-2xl font-bold">
            {siteName}
          </span>
        </Link>

        {/* Hamburger button, only on small screens */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-md border border-white/30 px-3 py-1 text-lg hover:bg-night-light lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* Links for large screens. The active one is gold with a gold line under it. */}
        <ul className="hidden gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive(link.href)
                    ? "border-gold text-gold"
                    : "border-transparent text-slate-200 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Account area: login/register when logged out, dashboard + logout when logged in */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link href={dashboardPathFor(user.role)} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20">
                {user.role === "ADMIN" ? "Admin" : user.role === "MANAGER" ? "Manager" : "My dashboard"}
              </Link>
              {/* Logout is a form whose action is a Server Action: it ends the session on the server */}
              <form action={logoutAction}>
                <button type="submit" className="rounded-lg border border-white/30 px-3 py-1.5 text-sm font-semibold hover:bg-white hover:text-night">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-1.5 text-sm font-semibold text-slate-200 hover:text-white">Log in</Link>
              <Link href="/register" className="rounded-lg bg-gold px-3 py-1.5 text-sm font-bold text-night hover:bg-gold-dark">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      {/* Dropdown links for small screens */}
      {menuOpen && (
        <ul className="border-t border-white/10 px-4 pb-3 pt-2 lg:hidden motion-safe:animate-rise" style={{ animationDuration: "300ms" }}>
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-md px-3 py-2 font-semibold ${
                  isActive(link.href) ? "bg-gold text-night" : "text-slate-200 hover:bg-night-light"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 border-t border-white/10 pt-2">
            {user ? (
              <div className="flex gap-2">
                <Link href={dashboardPathFor(user.role)} onClick={() => setMenuOpen(false)} className="flex-1 rounded-md bg-white/10 px-3 py-2 font-semibold">
                  {user.role === "ADMIN" ? "Admin" : user.role === "MANAGER" ? "Manager" : "My dashboard"}
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="rounded-md border border-white/30 px-3 py-2 font-semibold">Log out</button>
                </form>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-md bg-white/10 px-3 py-2 text-center font-semibold">Log in</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="flex-1 rounded-md bg-gold px-3 py-2 text-center font-bold text-night">Sign up</Link>
              </div>
            )}
          </li>
        </ul>
      )}

      {/* The 10 team colours under the navbar */}
      <TeamStripe />
    </header>
  );
}
