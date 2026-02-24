async function getAnalytics() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/admin/analytics`, {
    cache: 'no-store'
  });
  return response.json();
}

export default async function AdminPage() {
  const analytics = await getAnalytics();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Admin Console</h1>
      <p className="mt-2 text-slate-300">Moderation, commissions (12% short / 6% long), disputes and payout visibility.</p>
      <pre className="mt-6 overflow-x-auto rounded-lg border border-slate-800 bg-slate-900 p-4 text-sm">
        {JSON.stringify(analytics, null, 2)}
      </pre>
    </main>
  );
}
