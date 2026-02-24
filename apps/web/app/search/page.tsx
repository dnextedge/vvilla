import { searchListings } from '@/components/api';

export const dynamic = 'force-dynamic';

export default async function SearchPage() {
  const listings = await searchListings('?type=SHORT_STAY');

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h2 className="text-3xl font-semibold">Search (Map-ready)</h2>
      <p className="text-slate-300">Bounds + clustering are API-ready. Google Maps key is optional.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {listings?.map((listing: any) => (
          <article key={listing.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="font-semibold">{listing.title}</h3>
            <p className="text-sm text-slate-400">{listing.location.state} • {listing.location.city} • {listing.location.area}</p>
            <p className="mt-1">₦{listing.basePrice.toLocaleString()} / night</p>
            <p className="text-xs uppercase tracking-wide text-emerald-300">{listing.bookingMode}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
