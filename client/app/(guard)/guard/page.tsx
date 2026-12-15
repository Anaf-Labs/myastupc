"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import GateEventItem from "@/components/admin/GateEventItem";
import { Empty, Icon, tones } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import { errorMessage } from "@/lib/api";
import { deviceHref, getSummary, type GuardSummary } from "@/lib/guard";

export default function GuardHomePage() {
  const { getToken } = useAuth();
  const [data, setData] = useState<GuardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const d = await getSummary(await getToken());
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);

  return (
    <>
      <PageHeader title="Gate" sub="Scan a device’s QR sticker to see who owns it, then register it in or out." />

      <Link href="/guard/scan" className="mb-5 flex items-center gap-4 rounded-3xl bg-teal-600 p-5 text-white shadow-lg transition hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300 md:p-6">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 dark:bg-teal-950/15">
          <Icon name="scan" className="h-9 w-9" />
        </span>
        <span>
          <b className="block text-2xl font-extrabold leading-tight tracking-tight">Scan QR code</b>
          <span className="text-sm opacity-90">Open the camera and point it at the sticker</span>
        </span>
      </Link>

      {error && <div className="mb-5"><ErrorNotice message={error} onRetry={() => setReload((n) => n + 1)} /></div>}

      <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4">
        {[
          { label: "Entered today", value: data?.entering, icon: "in" as const, tone: tones.green },
          { label: "Left today", value: data?.leaving, icon: "out" as const, tone: tones.gray },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-3 p-4 md:p-[18px]">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.tone}`}><Icon name={s.icon} className="h-[22px] w-[22px]" /></span>
            <div>
              {loading ? <Skeleton className="mb-1.5 h-6 w-10" /> : <b className="block text-2xl font-extrabold leading-tight tracking-tight">{s.value ?? "—"}</b>}
              <span className="muted text-[13.5px]">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="card p-5 md:p-[22px]">
        <h2 className="mb-2 text-[16.5px] font-bold">Latest activity</h2>
        {loading ? (
          <div role="status" aria-busy="true" className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
              </div>
            ))}
            <span className="sr-only">Loading…</span>
          </div>
        ) : data?.recent.length ? (
          <ul>{data.recent.map((e) => <GateEventItem key={e.id} event={e} deviceHref={deviceHref} />)}</ul>
        ) : (
          !error && <Empty>Nothing registered yet. Scan a device to get started.</Empty>
        )}
      </section>
    </>
  );
}