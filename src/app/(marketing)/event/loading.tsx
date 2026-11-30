export default function EventsLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading upcoming events"
      className="bg-white py-16 lg:py-24"
    >
      <span className="sr-only">Loading upcoming sessions…</span>
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="h-3 w-32 animate-pulse rounded bg-brand-cream" />
        <div className="mt-3 h-10 w-64 animate-pulse rounded bg-brand-cream sm:w-80" />
        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-3xl border border-brand-border bg-white"
            >
              <div className="aspect-[16/8] animate-pulse bg-brand-cream" />
              <div className="space-y-4 p-6 sm:p-8">
                <div className="h-3 w-24 animate-pulse rounded bg-brand-cream" />
                <div className="h-8 w-3/4 animate-pulse rounded bg-brand-cream" />
                <div className="h-4 w-full animate-pulse rounded bg-brand-cream" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-brand-cream" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
