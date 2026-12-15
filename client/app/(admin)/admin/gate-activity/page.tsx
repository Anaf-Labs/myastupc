"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import GateEventItem from "@/components/admin/GateEventItem";
import { Empty } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import { api, errorMessage } from "@/lib/api";
import { FIRST_YEAR, GateEventType } from "@/lib/gateLogs";
import { DeviceUserType, DeviceStudentType, DeviceDeviceType } from "@/lib/types";

interface TypeForEventExtra {
  user: DeviceUserType;
  student: DeviceStudentType;
  device: DeviceDeviceType;
  event: {
    id: string;
    event: string;
    created_by: string;
    created_at: string;
  };
};

interface GetEventHistoryType {
  year: string;
  month: string;
  count: number;
  events: TypeForEventExtra[];
};

const dayLabel = (t: string) => new Date(t).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function GateActivityPage() {
  const { getToken } = useAuth();

  // Set after mount: reading the clock while rendering breaks static prerendering.
  const [now, setNow] = useState<Date | null>(null);
  const [year, setYear] = useState("");   // "" = all time
  const [month, setMonth] = useState(""); // "" = whole year, otherwise "0" (January) to "11" (December)

  const [events, setEvents] = useState<TypeForEventExtra[]>([]);
  const [summary, setSummary] = useState({ count: 0, entering: 0, leaving: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Start on the current month.
  useEffect(() => {
    const n = new Date();
    setNow(n);
    setYear(String(n.getFullYear()));
    setMonth(String(n.getMonth()));
  }, []);

  // Used to ignore a "load more" answer that arrives after the admin picked another period.
  const periodKey = useRef("");
  periodKey.current = `${year}-${month}-${reloadKey}`;

  // First page: runs whenever the year or month changes (or "Try again" is pressed).
  useEffect(() => {
    if (!now) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    setMoreError("");
    setEvents([]);
    (async () => {
      try {
        // const page = await getGateLogs({ range: rangeFor(year, month), token: await getToken() });
        const req = await api<GetEventHistoryType>(`/api/v1/admin/event/${year}/${Number(month)+1}`, { token: await getToken(), });
        if (cancelled) return;
        setEvents(req.data.events);
        setSummary({ count: req.data.count, entering: 0, leaving: 0 });
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, year, month, reloadKey]);
  

  const changeYear = (v: string) => {
    setYear(v);
    if (!v) setMonth(""); // a month only makes sense together with a year
  };

  const years = useMemo(() => {
    if (!now) return [];
    const list: number[] = [];
    for (let y = now.getFullYear(); y >= FIRST_YEAR; y--) list.push(y);
    return list;
  }, [now]);
  const monthNames = useMemo(
    () => Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleString(undefined, { month: "long" })),
    [],
  );
  const period = year ? (month ? `${monthNames[Number(month)]} ${year}` : year) : "total";

  // Group the loaded events by day (the server already sends them newest first).
  const days = useMemo(() => {
    const out: { label: string; events: GateEventType[] }[] = [];

    for (const e of events) {
      const label = dayLabel(e.event.created_at);
      const last = out[out.length - 1];

      const event: GateEventType = {
        id: e.event.id,
        student: {
          name: e.user.name,
          student_id: e.student.student_id,
        },
        device: {
          name: e.device.name,
          model: e.device.model,
          serial_number: e.device.serial_number,
        },
        type: e.event.event === "DEVICE_ENTER" ? "IN" : "OUT",
        created_at: e.event.created_at,
        created_by: e.event.created_by,
      };

      if (last && last.label === label) {
        last.events.push(event);
      } else {
        out.push({ label, events: [event] });
      }
    }

    return out;
  }, [events]);

  const busy = loading || !now;

  return (
    <>
      <PageHeader title="Gate activity" sub="Every time a device entered or left campus." />
      <section className="card p-5 md:p-[22px]">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[16.5px] font-bold">History</h2>
            <p className="muted text-sm">
              {busy || error
                ? "\u00A0"
                : `${summary.count} event${summary.count === 1 ? "" : "s"} ${year ? "in " : ""}${period}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select value={year} onChange={(e) => changeYear(e.target.value)} aria-label="Year" className="input w-auto min-w-[120px]">
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              disabled={!year}
              title={year ? undefined : "Choose a year first"}
              aria-label="Month"
              className="input w-auto min-w-[140px] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">Whole year</option>
              {monthNames.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </div>
        </div>

        {error && <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

        {busy && !error && (
          <div role="status" aria-busy="true" className="space-y-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
            <span className="sr-only">Loading gate activity…</span>
          </div>
        )}

        {!busy && !error && !events.length && <Empty>No gate activity in {period === "total" ? "this system yet" : period}.</Empty>}

        {!busy && !error && days.map((day) => (
          <div key={day.label} className="mb-3">
            <h3 className="sticky top-16 z-10 -mx-2 mb-1 mt-3 flex items-center justify-between rounded-lg bg-slate-100/95 px-3 py-2 text-sm font-bold backdrop-blur dark:bg-slate-800/95">
              <span>{day.label}</span>
              <span className="muted font-medium">{day.events.length} event{day.events.length === 1 ? "" : "s"}</span>
            </h3>
            <ul>{day.events.map((e) => <GateEventItem key={e.id} event={e} />)}</ul>
          </div>
        ))}

        {!busy && !error && events.length > 0 && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="muted text-[13px]">Showing {events.length} of {summary.count}</p>
            {/* {nextCursor && <LoadingButton loading={loadingMore} onClick={loadMore} className="btn-secondary">Load more</LoadingButton>} */}
            {moreError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{moreError}</p>}
          </div>
        )}
      </section>
    </>
  );
}