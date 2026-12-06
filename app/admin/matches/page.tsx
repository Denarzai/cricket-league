import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { createMatchAction, deleteMatchAction, updateMatchResultAction } from "@/app/actions/matches";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import SectionHeading from "@/components/SectionHeading";
import ActionForm from "@/components/forms/ActionForm";
import { inputClass } from "@/components/forms/Field";

export const metadata: Metadata = { title: "Manage matches" };

export default async function AdminMatchesPage() {
  await requireRole(["ADMIN"], "/admin/matches");
  const [matches, teams] = await Promise.all([
    prisma.match.findMany({ include: { homeTeam: true, awayTeam: true, _count: { select: { bookings: true } } }, orderBy: { matchNo: "asc" } }),
    prisma.team.findMany({ orderBy: { name: "asc" } }),
  ]);
  const upcoming = matches.filter((m) => m.status === "UPCOMING");
  const nextNo = (matches.at(-1)?.matchNo ?? 0) + 1;

  return (
    <div>
      <PageHeader title="Matches" subtitle="Add fixtures and enter results. The points table updates automatically." />
      <AdminNav active="/admin/matches" />

      <details className="mb-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <summary className="cursor-pointer font-display text-2xl font-bold text-night">+ Add a fixture</summary>
        <ActionForm action={createMatchAction} submitLabel="Add match" className="mt-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-sm font-semibold">Match no.<input name="matchNo" type="number" defaultValue={nextNo} className={inputClass} /></label>
            <label className="text-sm font-semibold">Date<input name="date" type="date" className={inputClass} /></label>
            <label className="text-sm font-semibold">Time<input name="time" defaultValue="7:30 PM" className={inputClass} /></label>
            <label className="text-sm font-semibold">Home team
              <select name="homeTeamId" className={inputClass}>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            </label>
            <label className="text-sm font-semibold">Away team
              <select name="awayTeamId" className={inputClass}>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            </label>
            <label className="text-sm font-semibold">Venue<input name="venue" placeholder="Wankhede Stadium, Mumbai" className={inputClass} /></label>
          </div>
        </ActionForm>
      </details>

      <SectionHeading title={`Enter results (${upcoming.length} upcoming)`} />
      <div className="mb-10 space-y-4">
        {upcoming.map((m) => (
          <div key={m.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-2xl font-bold text-night">Match {m.matchNo}: {m.homeTeam.shortName} vs {m.awayTeam.shortName}</p>
              <p className="text-sm text-slate-500">{formatDate(m.date)}, {m.time} · {m._count.bookings} bookings</p>
            </div>
            <ActionForm action={updateMatchResultAction.bind(null, m.id)} submitLabel="Save result" className="mt-3">
              <div className="grid gap-3 md:grid-cols-4">
                <label className="text-sm font-semibold">{m.homeTeam.shortName} score<input name="homeScore" placeholder="176/8 (20)" className={inputClass} /></label>
                <label className="text-sm font-semibold">{m.awayTeam.shortName} score<input name="awayScore" placeholder="179/4 (19.1)" className={inputClass} /></label>
                <label className="text-sm font-semibold">Winner
                  <select name="winnerId" className={inputClass}>
                    <option value={m.homeTeamId}>{m.homeTeam.name}</option>
                    <option value={m.awayTeamId}>{m.awayTeam.name}</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">Result text<input name="result" placeholder="CSK won by 6 wickets" className={inputClass} /></label>
              </div>
            </ActionForm>
          </div>
        ))}
      </div>

      <SectionHeading title="All matches" />
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-night text-white">
            <tr><th className="px-4 py-3">#</th><th className="px-4 py-3">Match</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Result</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody>
            {matches.map((m) => (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="px-4 py-2 font-bold">{m.matchNo}</td>
                <td className="px-4 py-2">{m.homeTeam.shortName} vs {m.awayTeam.shortName}</td>
                <td className="px-4 py-2">{formatDate(m.date)}</td>
                <td className="px-4 py-2">{m.result ?? "Upcoming"}</td>
                <td className="px-4 py-2">
                  <form action={deleteMatchAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="rounded-lg bg-ball px-3 py-1 text-xs font-bold text-white hover:bg-rose-800">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
