"use client";

// The public page. Anyone who scans a device's QR sticker with their phone camera lands here, no account needed:
//   <your site>/guest?serial-number=<serial number>
// Set NEXT_PUBLIC_FRONTEND_URL=https://your-site/guest so the stickers point to this page.

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import GuestDevice from "@/components/guest/GuestDevice";
import { Skeleton } from "@/components/loading/Skeleton";
import { api, ApiError, errorMessage } from "@/lib/api";
import { SERIAL_PARAM, deviceHref } from "@/lib/guard";
import { SITE } from "@/lib/site";

export interface DeviceInfoType {
  student: { name: string; student_id: string; department: string; img: string | null };
  device: { name: string | null; model: string; serial_number: string; roll_no: number; lost: boolean };
}

export default function GuestPage() {
  return (
    <div className="min-h-screen bg-slate-100 px-4 pb-10 pt-[max(env(safe-area-inset-top),1.5rem)] font-sans text-[15px] leading-relaxed text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center gap-3" aria-label={`${SITE.name}, home`}>
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-teal-600 text-white dark:bg-teal-400 dark:text-teal-950"><Icon name="laptop" className="h-5 w-5" /></span>
          <span><b className="block leading-tight">{SITE.name}</b><small className="muted">Whose device is this?</small></span>
        </Link>
        <Suspense fallback={<Loading />}>
          <Content />
        </Suspense>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

function Content() {
  const serial = useSearchParams().get(SERIAL_PARAM)?.trim() ?? "";
  const [info, setInfo] = useState<DeviceInfoType | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!serial) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    setInfo(null);
    setNotFound(false);
    setError("");
    (async () => {
      try {
        // const d = await getPublicDevice(serial);
        const req = await api<DeviceInfoType>(`/api/v1/guest/device/${serial}`);
        if (!cancelled) setInfo(req.data);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
        else setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [serial, reload]);

  if (!serial) {
    return (
      <section className="card p-5 text-center">
        <p className="font-bold">No QR code was scanned</p>
        <p className="muted mt-1 text-sm">Scan the sticker under the keyboard of a laptop to see whose it is.</p>
        <Link href="/" className="btn-secondary mt-4">About {SITE.name}</Link>
      </section>
    );
  }
  if (loading) return <Loading />;
  if (notFound) {
    return (
      <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-bold">Device not found</p>
        <p className="mt-1 text-sm">No device is registered with the serial number <b className="break-all">{serial}</b>. The sticker may be damaged or copied wrongly.</p>
      </div>
    );
  }
  if (error || !info) return <ErrorNotice message={error || "Something went wrong."} onRetry={() => setReload((n) => n + 1)} />;

  return (
    <>
      <GuestDevice info={info} />
      <p className="muted mt-4 text-center text-[13px]">
        Gate guard? <Link href={deviceHref(info.device.serial_number)} className="font-semibold text-teal-700 hover:underline dark:text-teal-300">Open the guard view</Link>
        {" · "}
        <Link href="/" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">About {SITE.name}</Link>
      </p>
    </>
  );
}