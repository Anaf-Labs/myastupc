"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import GateEventItem from "@/components/guard/GateEventItem";
import { Empty } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import { api, errorMessage } from "@/lib/api";
import { AllDeviceType } from "@/lib/types";

interface EventsType {
  event: "DEVICE_ENTER" | "DEVICE_EXIT";
  created_at: string;
};

interface EventsResponseType extends AllDeviceType {
  event: EventsType;
};

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function GuardHistoryPage() {
  const { getToken } = useAuth();
  const [today, setToday] = useState("");  // "YYYY-MM-DD", set after mount (the clock isn't read while rendering)
  const [date, setDate] = useState("");
  const [data, setData] = useState<EventsResponseType[]>([]);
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
        // const d = await getDay(date, await getToken());
        const req = await api<EventsResponseType[]>("/api/v1/guard/event", { token: await getToken() });
        if (!cancelled) setData(req.data);
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, reload]);

  const busy = loading || !date;

  return (
    <>
      <PageHeader title="My activity" sub="The events you registered, day by day." />
      <section className="card p-5 md:p-[22px]">

        <div className="mb-2">
          <h2 className="text-[16.5px] font-bold">Your Event's History</h2>
          <p className="muted text-sm">
            {busy || error || !data ? "\u00A0" : `${data.length} event${data.length === 1 ? "" : "s"}`}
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

        {!busy && !error && data && !data.length && <Empty>You didn’t register anything on this day.</Empty>}
        {!busy && !error && data && data.length > 0 && (
          <ul>{data.map((e) => <GateEventItem key={e.event.created_at} data={e} />)}</ul>
        )}
      </section>
    </>
  );
}