"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import { hasName } from "@/components/admin/DeviceName";
import { Empty } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import DeviceCard from "@/components/student/DeviceCard";
import MyDeviceModal from "@/components/student/MyDeviceModal";
import { api, errorMessage } from "@/lib/api";
import { SERIAL_PARAM } from "@/lib/student";
import { DeviceDeviceType } from "@/lib/types";

interface DeviceResponseType {
  count: number;
  devices: (DeviceDeviceType & { last_event: "DEVICE_ENTER" | "DEVICE_EXIT" | null } )[];
};

// useSearchParams() must sit under a <Suspense> boundary, otherwise `next build` fails for this page.
export default function MyDevicesPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <MyDevicesContent />
    </Suspense>
  );
}

function CardsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-4 sm:grid-cols-2">
      {[0, 1].map((i) => <Skeleton key={i} className="h-44 w-full rounded-2xl" />)}
      <span className="sr-only">Loading your devices…</span>
    </div>
  );
}

const norm = (v: string) => v.trim().toLowerCase();

function MyDevicesContent() {
  const { getToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [devices, setDevices] = useState<DeviceResponseType["devices"]>([]);
  const [loaded, setLoaded] = useState(false); // true after the first attempt finishes (success or failure)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busySerial, setBusySerial] = useState("");

  // The URL decides which device is open:  /student/devices?serial-number=<serial number>
  const selectedSerial = searchParams.get(SERIAL_PARAM);
  const selected = selectedSerial ? devices.find((d) => norm(d.serial_number) === norm(selectedSerial)) ?? null : null;

  const open = (serial: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(SERIAL_PARAM, serial);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  const close = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(SERIAL_PARAM);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const getDevices = async () => {
    if (loading) return;
    setLoading(true);
    setLoaded(false)
    setError("");
     try {
      const req = await api<DeviceResponseType>("/api/v1/student/device", { token: await getToken() });
      setDevices(req.data.devices);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoaded(true);
      setLoading(false);
    };
  };

  useEffect(() => {
    getDevices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const changed = (d: DeviceResponseType["devices"]) => setDevices((list) => list.map((x) => (x.serial_number === d.serial_number ? d : x)));

  const handleDeviceNameChange = async ({name, serialNumber}: { name: string; serialNumber: string; }) => {
    const req = await api<{old_name: string; new_name: string}>("/api/v1/student/device", { token: await getToken(), method: "PATCH", body: { name, serial_number:serialNumber } });
    return req.data;
    
  };

  const handleDeviceReport = async ({serialNumber, status}: { serialNumber: string; status: "FOUND" | "LOST" }) => {
    const req = await api<{serial_number: string; status: "FOUND" | "LOST"}>("/api/v1/student/device/report", { token: await getToken(), method: "POST", body: { serial_number:serialNumber, status } });
    return req.data;
  };

  const toggleLost = async ({serialNumber, status}: {serialNumber: string; status: "LOST" | "FOUND"}) => {
    if (busySerial) return;
    const msg = status==="LOST"
      ? "Mark this device as found? Guards will stop seeing the lost warning."
      : "Report this device as lost? Guards will be warned and will stop anyone taking it off campus.";
    if (!window.confirm(msg)) return;
    setBusySerial(serialNumber);
    setActionError("");
    try {
      const report = await handleDeviceReport({serialNumber, status});
      setDevices(prev => 
        prev.map(d => 
          d.serial_number === serialNumber
            ? { ...d, lost: report.status==="LOST"?true:false }
            : d
        )
      );
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusySerial("");
    }
  };

  const unnamed = devices.filter((d) => !hasName(d.name)).length;

  return (
    <>
      <PageHeader
        title="My devices"
        sub={loaded && !error ? `${devices.length} device${devices.length === 1 ? "" : "s"}. Name them, check their history, or report one lost.` : "Your registered laptops and tablets."}
      />

      {error && <ErrorNotice message={error} onRetry={getDevices} />}
      {actionError && <div className="mb-4"><ErrorNotice message={actionError} /></div>}

      {!loaded && <CardsSkeleton />}

      {loaded && !error && unnamed > 0 && (
        <div role="status" className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <b>{unnamed === 1 ? "One device has" : `${unnamed} devices have`} no name.</b> Open <b>Manage</b> and give {unnamed === 1 ? "it" : "them"} a name, so you can tell your devices apart.
        </div>
      )}

      {loaded && !error && (devices.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {devices.map((d) => (
            <DeviceCard key={d.serial_number} device={d} busy={busySerial === d.serial_number} onManage={() => open(d.serial_number)} onToggleLost={() => toggleLost({status:d.lost?"FOUND":"LOST", serialNumber:d.serial_number})} />
          ))}
        </div>
      ) : (
        <div className="card p-5"><Empty>No devices are registered to you yet. Bring your laptop to the admin to get it registered and receive its QR sticker.</Empty></div>
      ))}

      {loaded && !error && selectedSerial && !selected && (
        <div role="status" className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="min-w-0 text-sm"><b>That device isn’t registered to you</b> (<span className="break-all font-mono">{selectedSerial}</span>).</p>
          <button onClick={close} className="btn-secondary shrink-0">Clear</button>
        </div>
      )}

      <MyDeviceModal device={selected} onClose={close} onChanged={handleDeviceNameChange} setDevices={setDevices} handleDeviceReport={handleDeviceReport} />
    </>
  );
};