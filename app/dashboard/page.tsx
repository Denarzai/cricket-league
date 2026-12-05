import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { deleteFantasyTeamAction } from "@/app/actions/fantasy";
import { roleLabels } from "@/lib/labels";
import PageHeader from "@/components/PageHeader";
import SectionHeading from "@/components/SectionHeading";
import StatBox from "@/components/StatBox";
import BookingCard from "@/components/BookingCard";

export const metadata: Metadata = { title: "My dashboard" };

// The fan's own area. proxy.ts already sent logged-out users to /login,
// but we check AGAIN here (requireUser) — the proxy is the first check, not the only one.
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await requireUser("/dashboard");
  const { welcome } = await searchParams;

  // Only MY data: every query is filtered by userId = the logged-in user's id
  const [bookings, fantasyTeams] = await Promise.all([
    prisma.booking.findMany({
      where: { userId: user.id },
      include: { match: { include: { homeTeam: true, awayTeam: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.fantasyTeam.findMany({
      where: { userId: user.id },
      include: { players: { select: { id: true, name: true, slug: true } } }, // many-to-many read
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const confirmed = bookings.filter((b) => b.status === "CONFIRMED");
  const spent = confirmed.reduce((sum, b) => sum + b.total, 0);

  return (
    <div className="space-y-10">
      <PageHeader title={`Hi, ${user.name.split(" ")[0]}`} subtitle={`${roleLabels[user.role]} account · ${user.email}`} />

      {welcome && (
        <p className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800 ring-1 ring-emerald-200">
          🎉 Your account was created and you are logged in.
        </p>
      )}

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatBox label="Active bookings" value={confirmed.length} />
        <StatBox label="Tickets" value={confirmed.reduce((s, b) => s + b.quantity, 0)} />
        <StatBox label="Spent" value={`₹${spent.toLocaleString()}`} />
        <StatBox label="Fantasy teams" value={fantasyTeams.length} />
      </section>

      <section>
        <SectionHeading title="My bookings" linkHref="/tickets" linkText="Book tickets" />
        {bookings.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No bookings yet. <Link href="/tickets" className="font-semibold text-night underline">Book your first match</Link>.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bookings.map((b) => (
              <BookingCard key={b.id} booking={b} href={`/dashboard/bookings/${b.id}`} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeading title="My Fantasy XIs" linkHref="/fantasy" linkText="Build a team" />
        {fantasyTeams.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No saved teams yet. <Link href="/fantasy" className="font-semibold text-night underline">Pick your XI</Link>.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {fantasyTeams.map((ft) => (
              <div key={ft.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold text-night">{ft.name}</p>
                    <p className="text-sm text-slate-500">{ft.players.length} players · {ft.credits} credits</p>
                  </div>
                  {/* Delete form: the Server Action checks that this team belongs to me */}
                  <form action={deleteFantasyTeamAction}>
                    <input type="hidden" name="id" value={ft.id} />
                    <button type="submit" className="rounded-lg bg-ball px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800">Delete</button>
                  </form>
                </div>
                <p className="mt-3 text-sm text-slate-700">
                  {ft.players.map((p, i) => (
                    <span key={p.id}>
                      <Link href={`/players/${p.slug}`} className="hover:underline">{p.name}</Link>
                      {i < ft.players.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
