import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { updatePlayerStatsAction, updateTeamInfoAction } from "@/app/actions/manager";
import { playerRoleLabels } from "@/lib/labels";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import SectionHeading from "@/components/SectionHeading";
import StatBox from "@/components/StatBox";
import ActionForm from "@/components/forms/ActionForm";
import { inputClass } from "@/components/forms/Field";

export const metadata: Metadata = { title: "Team manager" };

// Bonus third role. Only MANAGER users get here (proxy + requireRole).
// Everything on this page is limited to user.managedTeamId — the manager's own team.
export default async function ManagerPage() {
  const user = await requireRole(["MANAGER"], "/manager");

  if (!user.managedTeamId) {
    return <PageHeader title="Team manager" subtitle="No team is assigned to your account yet. Ask an admin to assign one." />;
  }

  const team = await prisma.team.findUnique({
    where: { id: user.managedTeamId },
    include: { players: { orderBy: { name: "asc" } } },
  });
  if (!team) return <PageHeader title="Team manager" subtitle="Your team was not found." />;

  // Ticket sales for my team's upcoming matches (read-only for managers)
  const matches = await prisma.match.findMany({
    where: { status: "UPCOMING", OR: [{ homeTeamId: team.id }, { awayTeamId: team.id }] },
    include: { homeTeam: true, awayTeam: true, bookings: { where: { status: "CONFIRMED" }, select: { quantity: true, total: true } } },
    orderBy: { matchNo: "asc" },
  });

  const statFields = [
    ["matches", "Matches"], ["runs", "Runs"], ["highScore", "High score"], ["average", "Average"],
    ["strikeRate", "Strike rate"], ["wickets", "Wickets"], ["economy", "Economy"],
  ] as const;

  return (
    <div className="space-y-10">
      <section className="flex items-center gap-5 rounded-3xl p-6 text-white" style={{ background: `linear-gradient(120deg, ${team.color} 45%, #0f1e46)` }}>
        <Image src={team.logo} alt={team.name} width={90} height={90} className="rounded-full ring-4 ring-white/30" />
        <div>
          <p className="font-display text-lg font-bold text-white/70">Team manager</p>
          <h1 className="text-4xl font-extrabold sm:text-5xl">{team.name}</h1>
          <Link href={`/teams/${team.slug}`} className="text-sm underline">View public team page</Link>
        </div>
      </section>

      <section>
        <SectionHeading title="Ticket sales for my matches" />
        <div className="grid gap-4 md:grid-cols-3">
          {matches.map((m) => (
            <div key={m.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="font-display text-2xl font-bold text-night">{m.homeTeam.shortName} vs {m.awayTeam.shortName}</p>
              <p className="text-sm text-slate-500">Match {m.matchNo} · {formatDate(m.date)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <StatBox label="Tickets sold" value={m.bookings.reduce((s, b) => s + b.quantity, 0)} />
                <StatBox label="Revenue" value={`₹${m.bookings.reduce((s, b) => s + b.total, 0).toLocaleString()}`} />
              </div>
            </div>
          ))}
          {matches.length === 0 && <p className="text-slate-500">No upcoming matches.</p>}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <SectionHeading title="Team details" />
        <ActionForm action={updateTeamInfoAction} submitLabel="Save team details">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-sm font-semibold">Captain<input name="captain" defaultValue={team.captain} className={inputClass} /></label>
            <label className="text-sm font-semibold">Coach<input name="coach" defaultValue={team.coach} className={inputClass} /></label>
            <label className="text-sm font-semibold">Home ground<input name="homeGround" defaultValue={team.homeGround} className={inputClass} /></label>
          </div>
          <label className="block text-sm font-semibold">Description<textarea name="description" defaultValue={team.description} rows={3} className={inputClass} /></label>
        </ActionForm>
      </section>

      <section>
        <SectionHeading title="Squad stats" />
        <p className="-mt-2 mb-4 text-sm text-slate-500">You can update the season stats of your own players. Only admins can add, move or delete players.</p>
        <div className="space-y-4">
          {team.players.map((p) => (
            <details key={p.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <summary className="flex cursor-pointer items-center gap-3">
                <Image src={p.image} alt={p.name} width={36} height={36} className="rounded-full" />
                <span className="flex-1 font-semibold text-night">{p.name} <span className="text-sm text-slate-500">· {playerRoleLabels[p.role]}</span></span>
                <span className="text-sm text-slate-500">{p.runs} runs · {p.wickets} wkts</span>
              </summary>
              {/* .bind(null, p.id) fixes the first argument (playerId) of the Server Action */}
              <ActionForm action={updatePlayerStatsAction.bind(null, p.id)} submitLabel="Save stats" className="mt-4">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-7">
                  {statFields.map(([field, label]) => (
                    <label key={field} className="text-xs font-semibold">
                      {label}
                      <input name={field} type="number" step="any" min={0} defaultValue={p[field]} className={inputClass} />
                    </label>
                  ))}
                </div>
              </ActionForm>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
