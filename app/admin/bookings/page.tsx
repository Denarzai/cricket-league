import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { updateBookingStatusAction } from "@/app/actions/admin";
import { formatDate } from "@/lib/utils";
import { standLabels } from "@/lib/labels";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import ActionForm from "@/components/forms/ActionForm";

export const metadata: Metadata = { title: "All bookings" };

export default async function AdminBookingsPage() {
  await requireRole(["ADMIN"], "/admin/bookings");

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } }, // never the password
      match: { include: { homeTeam: true, awayTeam: true } },
    },
  });

  return (
    <div>
      <PageHeader title="All bookings" subtitle={`${bookings.length} bookings from every user.`} />
      <AdminNav active="/admin/bookings" />
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-night text-white">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Match</th>
              <th className="px-4 py-3">Tickets</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3"><p className="font-semibold">{b.user.name}</p><p className="text-xs text-slate-500">{b.user.email}</p></td>
                <td className="px-4 py-3">
                  <Link href={`/dashboard/bookings/${b.id}`} className="font-semibold hover:underline">
                    {b.match.homeTeam.shortName} vs {b.match.awayTeam.shortName}
                  </Link>
                  <p className="text-xs text-slate-500">Match {b.match.matchNo} · {formatDate(b.match.date)}</p>
                </td>
                <td className="px-4 py-3">{b.quantity} × {standLabels[b.stand]}</td>
                <td className="px-4 py-3 font-semibold">₹{b.total.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <ActionForm action={updateBookingStatusAction.bind(null, b.id)} submitLabel="Update" variant="secondary" className="flex flex-wrap items-center gap-2 space-y-0">
                    <select name="status" defaultValue={b.status} className="rounded-lg border border-slate-300 px-2 py-1.5">
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </ActionForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
