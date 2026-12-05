import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { updateUserRoleAction } from "@/app/actions/admin";
import { roleLabels } from "@/lib/labels";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import ActionForm from "@/components/forms/ActionForm";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const me = await requireRole(["ADMIN"], "/admin/users");
  const [users, teams] = await Promise.all([
    // `select` picks only safe fields: the password hash is never loaded here
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, managedTeamId: true, createdAt: true, _count: { select: { bookings: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div>
      <PageHeader title="Users" subtitle="Change a user's role. A Team Manager must be given a team." />
      <AdminNav active="/admin/users" />
      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="font-semibold text-night">{u.name} {u.id === me.id && <span className="text-xs text-slate-500">(you)</span>}</p>
              <p className="text-sm text-slate-500">
                {u.email} · {roleLabels[u.role]} · {u._count.bookings} bookings
              </p>
            </div>
            {u.id !== me.id && (
              <ActionForm action={updateUserRoleAction.bind(null, u.id)} submitLabel="Save" variant="secondary" className="flex flex-wrap items-center gap-2 space-y-0">
                <select name="role" defaultValue={u.role} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
                  <option value="USER">Fan</option>
                  <option value="MANAGER">Team Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <select name="managedTeamId" defaultValue={u.managedTeamId ?? ""} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
                  <option value="">No team</option>
                  {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </ActionForm>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
