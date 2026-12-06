import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { updatePlayerAction, deletePlayerAction } from "@/app/actions/players";
import { isObjectId } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import ActionForm from "@/components/forms/ActionForm";
import PlayerFormFields from "@/components/PlayerFormFields";

export const metadata: Metadata = { title: "Edit player" };

export default async function EditPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["ADMIN"], `/admin/players/${id}`);
  if (!isObjectId(id)) notFound();

  const [player, teams] = await Promise.all([
    prisma.player.findUnique({ where: { id } }),
    prisma.team.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!player) notFound();

  return (
    <div>
      <PageHeader title={`Edit ${player.name}`} subtitle="Change any field and save." />
      <AdminNav active="/admin/players" />
      <Link href="/admin/players" className="mb-4 inline-block text-sm font-semibold underline">← All players</Link>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <ActionForm action={updatePlayerAction.bind(null, player.id)} submitLabel="Save changes">
          <PlayerFormFields teams={teams} player={player} />
        </ActionForm>
        <form action={deletePlayerAction} className="mt-6 border-t border-slate-100 pt-4">
          <input type="hidden" name="id" value={player.id} />
          <button type="submit" className="rounded-lg bg-ball px-4 py-2 text-sm font-bold text-white hover:bg-rose-800">Delete player</button>
        </form>
      </div>
    </div>
  );
}
