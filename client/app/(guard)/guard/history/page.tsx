"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import GateEventItem from "@/components/admin/GateEventItem";
import { Empty } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import { errorMessage } from "@/lib/api";
import { dayKey, deviceHref, getDay, type GuardDay } from "@/lib/guard";

export default function GuardHistoryPage() {
  const { getToken } = useAuth();
  const [today, setToday] = useState("");  // "YYYY-MM-DD", set after mount (the clock isn't read while rendering)
  const [date, setDate] = useState("");
  const [data, setData] = useState<GuardDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const k = dayKey(new Date());
    setToday(k);
    setDate(k);
  }, []);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const d = await getDay(date, await getToken());
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, reload]);

  const shift = (days: number) => {
    const [y, m, d] = date.split("-").map(Number);
    setDate(dayKey(new Date(y, m - 1, d + days)));
  };
  const label = date
    ? (() => { const [y, m, d] = date.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); })()
    : "";
  const busy = loading || !date;

  return (
    <>
      <PageHeader title="My activity" sub="The events you registered, day by day." />
      <section className="card p-5 md:p-[22px]">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <button onClick={() => shift(-1)} disabled={!date} aria-label="Previous day" className="btn-secondary px-3.5">‹</button>
          <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Day" className="input w-auto min-w-[150px] flex-1 sm:flex-none" />
          <button onClick={() => shift(1)} disabled={!date || date >= today} aria-label="Next day" className="btn-secondary px-3.5 disabled:cursor-not-allowed disabled:opacity-50">›</button>
          {date && date !== today && <button onClick={() => setDate(today)} className="btn-secondary">Today</button>}
        </div>

        <div className="mb-2">
          <h2 className="text-[16.5px] font-bold">{label || "\u00A0"}</h2>
          <p className="muted text-sm">
            {busy || error || !data ? "\u00A0" : `${data.count} event${data.count === 1 ? "" : "s"} (${data.entering} entering, ${data.leaving} leaving)`}
          </p>
        </div>

        {error && <ErrorNotice message={error} onRetry={() => setReload((n) => n + 1)} />}

        {busy && !error && (
          <div role="status" aria-busy="true" className="space-y-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
                <Skeleton className="h-6 w-14" />
              </div>
            ))}
            <span className="sr-only">Loading…</span>
          </div>
        )}

        {!busy && !error && data && !data.events.length && <Empty>You didn’t register anything on this day.</Empty>}
        {!busy && !error && data && data.events.length > 0 && (
          <ul>{data.events.map((e) => <GateEventItem key={e.id} event={e} deviceHref={deviceHref} />)}</ul>
        )}
      </section>
    </>
  );
}