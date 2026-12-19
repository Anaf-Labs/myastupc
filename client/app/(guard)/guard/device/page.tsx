"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import DeviceName, { hasName } from "@/components/admin/DeviceName";
import { Icon, Tile } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import SuccessCard from "@/components/SuccessCard";
import { Skeleton } from "@/components/loading/Skeleton";
import Photo from "@/components/guard/Photo";
import { api, errorMessage } from "@/lib/api";
import { formatName } from "@/lib/helper";
import { AllDeviceType, DeviceDeviceType, DeviceStudentType, DeviceUserType } from "@/lib/types";
import { SERIAL_PARAM } from "@/lib/guard"; 

interface GetDeviceResponseType {
  student: AllDeviceType | null;
};

interface  TypeForEventExtra {
  user: DeviceUserType;
  student: DeviceStudentType;
  device: DeviceDeviceType;
  event: {
    id: string;
    event: "DEVICE_ENTER" | "DEVICE_EXIT";
    created_by: string;
    created_at: string;
  };
};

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

  const [info, setInfo] = useState<AllDeviceType | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [busy, setBusy] = useState<"IN" | "OUT" | null>(null);
  const [actionError, setActionError] = useState("");
  const [done, setDone] = useState<TypeForEventExtra | null>(null);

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
        const req = await api<GetDeviceResponseType>(`/api/v1/guard/device/${serial}`, {token: await getToken()});
        if (!cancelled) {
          setInfo(req.data.student);
          if (!req.data.student)
            setNotFound(true)
        };
      } catch (e) {
        if (cancelled) return;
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

  const { student, device, user } = info;

  const register = async (type: "IN" | "OUT") => {
    if (busy) return;
    setBusy(type);
    setActionError("");
    try {
      const req = await api<{event: "DEVICE_ENTER" | "DEVICE_EXIT"}>(`/api/v1/guard/event/device/${device.serial_number}`, { token: await getToken(), body: { event: type === "IN" ? "DEVICE_ENTER" : "DEVICE_EXIT" } });
      const now = new Date()
      setDone({
        event: { 
          id:"0", 
          created_at:now.toISOString(), 
          created_by:"", 
          event: req.data.event 
        }, 
        device: {
          name: device.name, 
          model: device.model, 
          serial_number: device.serial_number, 
          created_at:device.created_at, 
          created_by:device.created_by, 
          img_1:device.img_1, 
          img_2:device.img_2, 
          img_3:device.img_3, 
          lost:device.lost, 
          roll_no:device.roll_no, 
          updated_at:device.updated_at
        }, 
        user: {
          name:user.name, 
          created_at:user.created_at, 
          email:user.email, 
          gender:user.gender, 
          img:user.img, 
          phone:user.phone, 
          role:user.role, 
          updated_at:user.updated_at
        }, 
        student: {
          student_id: student.student_id, 
          created_at:student.created_at, 
          department:student.department, 
          section:student.section, 
          student_code:student.student_code, 
          updated_at:student.updated_at,
        }, 
    });
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(null);
    };
  };

  if (done) {
    const entered = done.event.event === "DEVICE_ENTER";
    return (
      <SuccessCard
        title={entered ? "Entry registered" : "Exit registered"}
        message={`${hasName(device.name) ? device.name : "The device"} ${entered ? "entered" : "left"} campus at ${new Date(done.event.created_at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}.`}
        details={[
          { label: "Student", value: formatName(user.name) },
          { label: "Student ID", value: student.student_id },
          { label: "Device", value: hasName(device.name) ? device.name : "No name" },
          { label: "Roll no.", value: device.roll_no },
          { label: "Time", value: when(done.event.created_at) },
        ]}
        actions={[
          { label: "Scan next device", icon: "scan", href: "/guard/scan" },
          { label: "Home", href: "/guard", variant: "secondary" },
        ]}
      />
    );
  };

  return (
    <>
      <PageHeader title="Who owns this device?" sub="Check the person, then register the event." />

      
    {device.lost && (
      <div
        role="alert"
        aria-live="assertive"
        className="mb-6 overflow-hidden rounded-2xl border-4 border-red-600 bg-red-50 shadow-lg shadow-red-500/20 dark:border-red-500 dark:bg-red-950"
      >
        {/* Emergency Header */}
        <div className="flex items-center gap-3 bg-red-600 px-5 py-5 text-white">
          <Icon name="warn" className="h-10 w-10 shrink-0" />

          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-red-100">
              Security alert · Immediate action required
            </p>
            <h2 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
              STOP — LOST DEVICE
            </h2>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">

          <div className="text-center">
            <p className="text-4xl font-black uppercase text-red-700 dark:text-red-400 sm:text-5xl">
              DO NOT RELEASE!
            </p>

            <p className="mt-3 text-base font-bold text-red-800 dark:text-red-200">
              THIS COMPUTER HAS BEEN REPORTED LOST.
            </p>
          </div>

          {/* Device Identification */}
          <div className="rounded-xl border-2 border-red-300 bg-white p-4 dark:border-red-800 dark:bg-red-900/30">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-300">
              Reported device
            </p>

            <p className="text-xl font-black text-gray-900 dark:text-white">
              {hasName(device.name) ? device.name : device.model}
            </p>

            <p className="mt-1 break-all text-sm font-semibold text-gray-600 dark:text-gray-300">
              Serial: {device.serial_number}
            </p>
          </div>

          {/* Required Actions */}
          <div className="rounded-xl bg-red-600 p-4 text-white">
            <p className="mb-3 text-sm font-black uppercase tracking-wider">
              Required security action
            </p>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg font-black text-red-600">
                  1
                </span>
                <p className="font-bold">
                  HOLD THE COMPUTER. Do not allow it to leave campus.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg font-black text-red-600">
                  2
                </span>
                <p className="font-bold">
                  Contact the campus administration immediately.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg font-black text-red-600">
                  3
                </span>
                <p className="font-bold">
                  Hold until ownership is verified and authorized.
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-sm font-black uppercase text-red-700 dark:text-red-300">
            Security priority: Do not release this device.
          </p>
        </div>
      </div>
    )}


      <section className="card mb-4 p-5">
        <p className="muted mb-3 text-[13px] font-semibold">Student</p>
        <div className="flex items-center gap-4">
          <Photo name={user.name} src={user?.img} large />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold leading-tight">{formatName(user.name)}</h2>
            <p className="muted text-sm">{student.student_id}</p>
            <p className="muted text-sm">{student.department}{student.section ? ` · Section ${student.section}` : ""}</p>
              <a href={`tel:${user.phone}`} className="link-btn text-sm">{user.phone}</a>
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
      </section>

      {actionError && (
        <div className="mb-3">
          <ErrorNotice message={actionError} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => register("IN")}
          disabled={!!busy || device.lost}
          className="flex min-h-16 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-4 font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === "IN" ? (
            <span className="animate-spin">◌</span>
          ) : (
            <Icon name="in" className="h-5 w-5" />
          )}
          Getting In
        </button>

        <button
          type="button"
          onClick={() => register("OUT")}
          disabled={!!busy || device.lost}
          className="flex min-h-16 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === "OUT" ? (
            <span className="animate-spin">◌</span>
          ) : (
            <Icon name="out" className="h-5 w-5" />
          )}
          Getting Out
        </button>
      </div>

      {device.lost && (
        <p className="mt-3 text-center text-sm font-semibold text-red-600">
          Entry and exit registration disabled because this device is reported lost.
        </p>
      )}

    </>
  );
}