interface SeoParams {
  params: { state: string; city: string; area: string; category: string };
}

export default function SeoLandingPage({ params }: SeoParams) {
  const path = `/nigeria/${params.state}/${params.city}/${params.area}/${params.category}`;

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold capitalize">{params.category.replace('-', ' ')} in {params.area}</h1>
      <p className="mt-2 text-slate-300">SEO path: {path}</p>
      <p className="mt-4">AI drafts can be generated in admin, then manually edited and published for search ranking.</p>
      <a
        href={`https://wa.me/2348000000000?text=${encodeURIComponent(`Hi Vanis Villa, I need help with ${path}`)}`}
        className="mt-6 inline-block rounded-lg bg-green-500 px-4 py-2 font-semibold text-black"
      >
        WhatsApp concierge
      </a>
    </main>
  );
}
