// The dark "floodlit" card used by the login and register pages
export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200 md:grid-cols-2">
      <div className="floodlights hidden flex-col justify-end p-10 text-white md:flex">
        <p className="font-display text-xl font-bold text-gold">IPL Dashboard</p>
        <h1 className="mt-2 text-5xl font-extrabold leading-none">{title}</h1>
        <p className="mt-4 text-slate-300">{subtitle}</p>
      </div>
      <div className="p-6 sm:p-10">
        <h1 className="mb-6 text-4xl font-extrabold text-night md:hidden">{title}</h1>
        {children}
      </div>
    </div>
  );
}
