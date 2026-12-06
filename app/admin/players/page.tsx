import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { createPlayerAction, deletePlayerAction } from "@/app/actions/players";
import { playerRoleLabels } from "@/lib/labels";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import ActionForm from "@/components/forms/ActionForm";
import PlayerFormFields from "@/components/PlayerFormFields";

export const metadata: Metadata = { title: "Manage players" };

export default async function AdminPlayersPage() {
  await requireRole(["ADMIN"], "/admin/players");
  const [players, teams] = await Promise.all([
    prisma.player.findMany({ include: { team: true }, orderBy: [{ teamId: "asc" }, { name: "asc" }] }),
    prisma.team.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Players" subtitle={`${players.length} players. Add, edit or delete.`} />
      <AdminNav active="/admin/players" />

      <details className="mb-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <summary className="cursor-pointer font-display text-2xl font-bold text-night">+ Add a player</summary>
        <ActionForm action={createPlayerAction} submitLabel="Add player" className="mt-4">
          <PlayerFormFields teams={teams} />
        </ActionForm>
      </details>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-night text-white">
            <tr>
              <th className="px-4 py-3">Player</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-center">Runs</th><th className="px-4 py-3 text-center">Wkts</th><th className="px-4 py-3 text-center">Credits</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="px-4 py-2">
                  <Link href={`/players/${p.slug}`} className="flex items-center gap-2 font-semibold hover:underline">
                    <Image src={p.image} alt="" width={28} height={28} className="rounded-full" />{p.name}
                  </Link>
                </td>
                <td className="px-4 py-2">{p.team.shortName}</td>
                <td className="px-4 py-2">{playerRoleLabels[p.role]}</td>
                <td className="px-4 py-2 text-center">{p.runs}</td>
                <td className="px-4 py-2 text-center">{p.wickets}</td>
                <td className="px-4 py-2 text-center">{p.credits}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <Link href={`/admin/players/${p.id}`} className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold hover:border-night">Edit</Link>
                    <form action={deletePlayerAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="rounded-lg bg-ball px-3 py-1 text-xs font-bold text-white hover:bg-rose-800">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
