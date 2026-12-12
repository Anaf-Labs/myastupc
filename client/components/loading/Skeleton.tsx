// Grey placeholder shapes with a moving shine. Use them to show the page's layout while data loads.
// Needs the .skeleton class and the shimmer keyframes from globals-loader.css.

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

/** Looks like the students / devices table. */
export function TableSkeleton({ rows = 6, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading table" className="card overflow-hidden">
      <div className="th flex items-center gap-6">
        {Array.from({ length: cols }, (_, i) => <Skeleton key={i} className={`h-3 ${i === 0 ? "flex-[2]" : "flex-1"}`} />)}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-6 border-t border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <div className="flex flex-[2] items-center gap-3">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
          </div>
          {Array.from({ length: cols - 1 }, (_, c) => <Skeleton key={c} className="h-3.5 flex-1" />)}
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Looks like the four dashboard number cards. */
export function StatsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading numbers" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card flex items-center gap-3 p-4 md:p-[18px]">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl md:h-[46px] md:w-[46px]" />
          <div className="flex-1 space-y-2"><Skeleton className="h-6 w-12" /><Skeleton className="h-3 w-20" /></div>
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}