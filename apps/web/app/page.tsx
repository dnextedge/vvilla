import Link from 'next/link';

const highlights = [
  'Escrow-first payments for every stay',
  'Short stay instant or request-to-book',
  'Long stay inquiry, approval, lease and rent flow',
  'Admin moderation, KYC and commission controls'
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-4xl font-bold">Vanis Villa</h1>
      <p className="mt-3 text-slate-300">Nigeria-wide Airbnb-like marketplace for short and long stays.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {highlights.map((item) => (
          <div key={item} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            {item}
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/search" className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-900">
          Explore listings
        </Link>
        <Link href="/admin" className="rounded-lg border border-slate-700 px-4 py-2">
          Open admin panel
        </Link>
      </div>
    </main>
  );
}
