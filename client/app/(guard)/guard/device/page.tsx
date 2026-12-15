"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import DeviceName, { hasName } from "@/components/admin/DeviceName";
import { Badge, Icon, Tile, tones } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import SuccessCard from "@/components/SuccessCard";
import LoadingButton from "@/components/loading/LoadingButton";
import { Skeleton } from "@/components/loading/Skeleton";
import Photo from "@/components/guard/Photo";
import { ApiError, errorMessage } from "@/lib/api";
import type { GateEventType } from "@/lib/gateLogs";
import { SERIAL_PARAM, getDeviceBySerial, registerEvent, type GuardDeviceInfo } from "@/lib/guard";
import { formatName } from "@/lib/helper";

// useSearchParams() must sit under a <Suspense> boundary, otherwise `next build` fails for this page.
export default function GuardDevicePage() {
  return (
    <Suspense fallback={<DeviceSkeleton />}>
      <DeviceContent />
    </Suspense>
  );
}

function DeviceSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

const when = (t: string) => new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function DeviceContent() {
  const { getToken } = useAuth();
  const serial = useSearchParams().get(SERIAL_PARAM)?.trim() ?? "";

  const [info, setInfo] = useState<GuardDeviceInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [busy, setBusy] = useState<"IN" | "OUT" | null>(null);
  const [actionError, setActionError] = useState("");
  const [done, setDone] = useState<GateEventType | null>(null);

  useEffect(() => {
    if (!serial) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    setInfo(null);
    setNotFound(false);
    setError("");
    setDone(null);
    (async () => {
      try {
        const d = await getDeviceBySerial(serial, await getToken());
        if (!cancelled) setInfo(d);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
        else setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serial, reload]);

  if (!serial) {
    return (
      <>
        <PageHeader title="No device selected" sub="Scan a QR sticker or enter a serial number first." />
        <Link href="/guard/scan" className="btn"><Icon name="scan" />Scan QR code</Link>
      </>
    );
  }
  if (loading) return <DeviceSkeleton />;

  if (notFound) {
    return (
      <>
        <PageHeader title="Device not found" sub="Nothing is registered with this serial number." />
        <div role="status" className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="text-sm"><b>{serial}</b> isn’t in the system. The sticker may be wrong, or the device was never registered. Ask the admin.</p>
        </div>
        <Link href="/guard/scan" className="btn"><Icon name="scan" />Scan again</Link>
      </>
    );
  }
  if (error || !info) {
    return (
      <>
        <PageHeader title="Device" sub={serial} />
        <ErrorNotice message={error || "Something went wrong."} onRetry={() => setReload((n) => n + 1)} />
      </>
    );
  }

  const { student, device, last_event } = info;
  const inside = last_event?.type.toUpperCase() === "IN";
  const next: "IN" | "OUT" = inside ? "OUT" : "IN";

  const register = async (type: "IN" | "OUT") => {
    if (busy) return;
    if (last_event?.type.toUpperCase() === type && !window.confirm(`This device is already marked as ${type === "IN" ? "inside" : "outside"} campus. Register it again?`)) return;
    setBusy(type);
    setActionError("");
    try {
      setDone(await registerEvent(device.serial_number, type, await getToken()));
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  if (done) {
    const entered = done.type.toUpperCase() === "IN";
    return (
      <SuccessCard
        title={entered ? "Entry registered" : "Exit registered"}
        message={`${hasName(device.name) ? device.name : "The device"} ${entered ? "entered" : "left"} campus at ${new Date(done.created_at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}.`}
        details={[
          { label: "Student", value: formatName(student.name) },
          { label: "Student ID", value: student.student_id },
          { label: "Device", value: hasName(device.name) ? device.name : "No name" },
          { label: "Roll no.", value: device.roll_no },
          { label: "Time", value: when(done.created_at) },
        ]}
        actions={[
          { label: "Scan next device", icon: "scan", href: "/guard/scan" },
          { label: "Home", href: "/guard", variant: "secondary" },
        ]}
      />
    );
  }

  const action = (type: "IN" | "OUT", primary: boolean) => (
    <LoadingButton
      key={type}
      loading={busy === type}
      disabled={busy !== null}
      onClick={() => register(type)}
      className={`${primary ? "btn py-4 text-base" : "btn-secondary py-3"} w-full justify-center`}
    >
      <Icon name={type === "IN" ? "in" : "out"} />
      {type === "IN" ? "Register entry (coming in)" : "Register exit (going out)"}
    </LoadingButton>
  );

  return (
    <>
      <PageHeader title="Who owns this device?" sub="Check the person, then register the event." />

      {device.lost && (
        <div role="alert" className="mb-4 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <Icon name="warn" className="mt-0.5 h-5 w-5" />
          <div>
            <p className="font-bold">This device was reported lost</p>
            <p className="text-sm">Don’t let it leave until the admin has been told.</p>
          </div>
        </div>
      )}

      <section className="card mb-4 p-5">
        <p className="muted mb-3 text-[13px] font-semibold">Student</p>
        <div className="flex items-center gap-4">
          <Photo name={student.name} src={student.img} large />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold leading-tight">{formatName(student.name)}</h2>
            <p className="muted text-sm">{student.student_id}</p>
            <p className="muted text-sm">{student.department}{student.section ? ` · Section ${student.section}` : ""}</p>
            {student.phone && <a href={`tel:${student.phone}`} className="link-btn text-sm">{student.phone}</a>}
          </div>
        </div>
      </section>

      <section className="card mb-4 p-5">
        <p className="muted mb-3 text-[13px] font-semibold">Device</p>
        <div className="flex items-center gap-3.5">
          <Tile icon="laptop" tone={hasName(device.name) ? "gray" : "amber"} />
          <div className="min-w-0 flex-1">
            <p className="text-lg"><DeviceName name={device.name} /></p>
            <p className="muted break-all text-sm">{device.model} · {device.serial_number}</p>
          </div>
          <div className="shrink-0 rounded-xl bg-slate-100 px-3 py-1.5 text-center dark:bg-slate-800">
            <p className="muted text-[11px] leading-tight">Roll no.</p>
            <p className="text-xl font-extrabold leading-tight tabular-nums">{device.roll_no}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
          <div>
            <p className="muted text-[13px]">Right now</p>
            <small className="muted">{last_event ? `since ${when(last_event.created_at)}` : "No gate activity yet"}</small>
          </div>
          {last_event ? (inside ? <Badge tone={tones.green}>Inside campus</Badge> : <Badge tone={tones.gray}>Outside campus</Badge>) : <Badge tone={tones.amber}>Not seen yet</Badge>}
        </div>
      </section>

      {actionError && <div className="mb-3"><ErrorNotice message={actionError} /></div>}

      <div className="grid gap-3">
        {action(next, true)}
        {action(next === "IN" ? "OUT" : "IN", false)}
      </div>
    </>
  );
}