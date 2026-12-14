"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import { Avatar, Badge, Empty, SearchBox, Tile, tones } from "@/components/admin/ui";
import DeviceName, { hasName } from "@/components/admin/DeviceName";
import DeviceModal from "@/components/admin/DeviceModal";
import ErrorNotice from "@/components/ErrorNotice";
import PageLoader from "@/components/loading/PageLoader";
import { fdate } from "@/lib/admin/utils";
import { api, errorMessage } from "@/lib/api";
import { formatName } from "@/lib/helper";
import { AllDeviceType } from "@/lib/types";

interface GetDevicesType {
  count: number;
  devices: AllDeviceType[];
};

// useSearchParams() must sit under a <Suspense> boundary, otherwise `next build` fails for this page.
export default function DevicesPage() {
  return (
    <Suspense fallback={<PageLoader title="Loading devices" message="Fetching the device list…" />}>
      <DevicesContent />
    </Suspense>
  );
}

const norm = (v: string) => v.trim().toLowerCase();

function DevicesContent() {
  const { getToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false); // true after the first attempt finishes (success or failure)
  const [devices, setDevices] = useState<AllDeviceType[]>([]);
  const [q, setQ] = useState("");

  // The URL decides which device is open:  /admin/devices?id=<serial number>
  const selectedId = searchParams.get("id");
  const selectedItem = selectedId ? devices.find((d) => norm(d.device.serial_number) === norm(selectedId)) ?? null : null;

  const openDevice = (serial: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("id", serial);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  const closeDevice = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("id");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Devices without a name can be found by typing "no name".
  const rows = devices.filter(({ user, student, device }) =>
    `${hasName(device.name) ? device.name : "no name"} ${device.model} ${device.serial_number} ${user.name} ${student.student_id}`.toLowerCase().includes(q.toLowerCase()),
  );

  const getDevices = async () => {
    setError(""); // the old error text disappears as soon as we call the API again
    try {
      const req = await api<GetDevicesType>("/api/v1/admin/device", { token: await getToken() });
      setDevices(req.data.devices);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    getDevices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loaded) return <PageLoader title="Loading devices" message="Fetching the device list…" />;

  const owners = new Set(devices.map((d) => d.student.student_id)).size;
  const unnamed = devices.filter((d) => !hasName(d.device.name)).length;

  return (
    <>
      <PageHeader
        title="Devices"
        sub={`${devices.length} registered across ${owners} student${owners === 1 ? "" : "s"}.${unnamed ? ` ${unnamed} without a name.` : ""} Select a device to see its history.`}
      />

      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={getDevices} /></div>}

      {!error && (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <SearchBox value={q} onChange={setQ} placeholder="Search by name, model, serial number or owner" />
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="th">Device</th>
                  <th className="th">Owner</th>
                  <th className="th">R.no</th>
                  <th className="th">Registered</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ user, student, device }) => (
                  <tr key={device.serial_number} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Tile icon="laptop" tone={hasName(device.name) ? "gray" : "amber"} />
                        <span>
                          <button onClick={() => openDevice(device.serial_number)} className="link-btn cursor-pointer" title="See this device’s history">
                            <DeviceName name={device.name?.toUpperCase()} />
                          </button>
                          <br /><small className="muted">{device.model} · {device.serial_number}</small>
                        </span>
                      </div>
                    </td>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} />
                        <span>
                          <Link href={`/admin/students?id=${encodeURIComponent(student.student_id)}`} className="link-btn">{formatName(user.name)}</Link>
                          <br /><small className="muted">{student.student_id}</small>
                        </span>
                      </div>
                    </td>
                    <td className="td">{device.roll_no}</td>
                    <td className="td">{device.created_at ? fdate(new Date(device.created_at).getTime()) : "—"}</td>
                    <td className="td"><Badge tone={tones.gray}>Soon</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <Empty>{devices.length ? "No devices match your search." : "No devices registered yet."}</Empty>}
          </div>
        </>
      )}

      <DeviceModal item={selectedItem} onClose={closeDevice} />
    </>
  );
}