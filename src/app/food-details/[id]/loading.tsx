export default function FoodDetailsLoading() {
  return (
    <div className="mx-auto grid w-full max-w-360 grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
      <div className="h-[320px] animate-pulse rounded-xl bg-muted" />
      <div className="space-y-6">
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded bg-muted" />
        <div className="h-10 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-40 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
