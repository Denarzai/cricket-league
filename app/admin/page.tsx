import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import PageHeader from "@/components/PageHeader";
import AdminNav from "@/components/AdminNav";
import StatBox from "@/components/StatBox";
import SectionHeading from "@/components/SectionHeading";
import BookingCard from "@/components/BookingCard";

export const metadata: Metadata = { title: "Admin dashboard" };

// /admin — ADMIN only. proxy.ts blocks other roles first, and requireRole checks again here.
export default async function AdminPage() {
  await requireRole(["ADMIN"], "/admin");

  const [users, players, upcoming, bookings, revenue, recent] = await Promise.all([
    prisma.user.count(),
    prisma.player.count(),
    prisma.match.count({ where: { status: "UPCOMING" } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.booking.aggregate({ _sum: { total: true }, where: { status: "CONFIRMED" } }),
    prisma.booking.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { match: { include: { homeTeam: true, awayTeam: true } } },
    }),
  ]);

  return (
    <div>
      <PageHeader title="Admin dashboard" subtitle="Manage players, matches, bookings and users." />
      <AdminNav active="/admin" />
      <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatBox label="Users" value={users} />
        <StatBox label="Players" value={players} />
        <StatBox label="Upcoming matches" value={upcoming} />
        <StatBox label="Active bookings" value={bookings} />
        <StatBox label="Revenue" value={`₹${(revenue._sum.total ?? 0).toLocaleString()}`} />
      </section>
      <section className="mt-10">
        <SectionHeading title="Latest bookings" linkHref="/admin/bookings" linkText="All bookings" />
        <div className="grid gap-4 md:grid-cols-3">
          {recent.map((b) => (
            <BookingCard key={b.id} booking={b} href={`/dashboard/bookings/${b.id}`} />
          ))}
        </div>
      </section>
    </div>
  );
}
