export default function CategoryLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-8 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
    </div>
  )
}
