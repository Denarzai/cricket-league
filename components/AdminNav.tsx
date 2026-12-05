import Link from "next/link";

// Sub-menu shown at the top of every admin page
const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/players", label: "Players" },
  { href: "/admin/matches", label: "Matches" },
  { href: "/admin/users", label: "Users" },
];

export default function AdminNav({ active }: { active: string }) {
  return (
    <nav className="mb-8 flex flex-wrap gap-2 rounded-2xl bg-night p-2">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`rounded-lg px-4 py-2 text-sm font-bold ${active === l.href ? "bg-gold text-night" : "text-slate-200 hover:bg-night-light"}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
