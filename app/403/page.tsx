import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Access denied" };

// proxy.ts and requireRole() send users here when their role is not allowed.
export default function ForbiddenPage() {
  return (
    <div className="floodlights mx-auto max-w-2xl rounded-3xl p-10 text-center text-white">
      <p className="font-display text-8xl font-extrabold text-gold">403</p>
      <h1 className="mt-2 text-4xl font-extrabold">Access denied</h1>
      <p className="mt-3 text-slate-300">
        You are logged in, but your account does not have permission to open this page.
      </p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-gold px-6 py-3 font-bold text-night hover:bg-gold-dark">
        Back to home
      </Link>
    </div>
  );
}
