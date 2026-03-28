export function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl border border-rose-100 bg-white">
      <div className="aspect-[4/3] bg-rose-100" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-20 rounded bg-rose-100" />
        <div className="h-5 w-3/4 rounded bg-rose-100" />
        <div className="h-8 w-1/3 rounded bg-rose-100" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}
