export default function FeedLoading() {
  return (
    <div className="min-h-screen">
      {/* Header skeleton */}
      <div className="border-b border-co-border px-4 py-5 md:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="skeleton mb-2 h-7 w-36 rounded-xl" />
          <div className="skeleton h-4 w-24 rounded-lg" />
          <div className="mt-4 flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-7 w-20 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-lg)] border border-co-border bg-co-bg">
              <div className="space-y-3 p-5">
                <div className="flex gap-2">
                  <div className="skeleton h-5 w-20 rounded-full" />
                  <div className="skeleton h-5 w-14 rounded-full" />
                </div>
                <div className="skeleton h-5 w-4/5 rounded-lg" />
                <div className="skeleton h-5 w-2/3 rounded-lg" />
                <div className="space-y-1.5">
                  <div className="skeleton h-3.5 w-full rounded" />
                  <div className="skeleton h-3.5 w-5/6 rounded" />
                  <div className="skeleton h-3.5 w-4/6 rounded" />
                </div>
                <div className="skeleton h-1.5 w-full rounded-full" />
                <div className="flex gap-2 border-t border-co-border pt-4">
                  <div className="skeleton h-7 w-14 rounded-lg" />
                  <div className="skeleton h-7 w-14 rounded-lg" />
                  <div className="skeleton h-7 w-20 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
