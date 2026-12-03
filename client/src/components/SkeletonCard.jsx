export function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm animate-pulse">
      <div className="flex items-start gap-3.5">
        <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 bg-slate-200 rounded" />
          <div className="h-3.5 w-1/2 bg-slate-200 rounded" />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-20 bg-slate-200 rounded-full" />
        <div className="h-6 w-24 bg-slate-200 rounded-full" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full bg-slate-200 rounded" />
        <div className="h-3 w-2/3 bg-slate-200 rounded" />
      </div>
      <div className="mt-5 flex gap-2.5">
        <div className="h-9 flex-1 bg-slate-200 rounded-xl" />
        <div className="h-9 flex-1 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}
