"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import GateEventItem from "@/components/student/GateEventItem";
import { hasName } from "@/components/admin/DeviceName";
import { Empty, Icon, tones, type IconName } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import Photo from "@/components/guard/Photo";
import { Skeleton } from "@/components/loading/Skeleton";
import { errorMessage } from "@/lib/api";
import type { GateEventType } from "@/lib/gateLogs";
import { formatName } from "@/lib/helper";
import { getMe, getMyActivity, getMyDevices, myDeviceHref, type MyDevice, type MyProfile } from "@/lib/student";
import { useRouter } from "next/navigation";
import { DeviceDeviceType, DeviceStudentType, DeviceUserType } from "@/lib/types";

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

export default function StudentHomePage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const { user } = useUser();
  const { openUserProfile } = useClerk();

  const [me, setMe] = useState<MyProfile | null>(null);
  const [devices, setDevices] = useState<DeviceDeviceType[]>([]);
  const [activity, setActivity] = useState<TypeForEventExtra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    router.replace("/student/devices")
  }, []);

  if (loading)
    return;

  useEffect(() => {
    // let cancelled = false;
    // setLoading(true);
    // setError("");
    // (async () => {
    //   try {
    //     const token = await getToken();
    //     const [m, d, a] = await Promise.all([getMe(token), getMyDevices(token), getMyActivity(token)]);
    //     if (cancelled) return;
    //     setMe(m);
    //     setDevices(d);
    //     setActivity(a);
    //   } catch (e) {
    //     if (!cancelled) setError(errorMessage(e));
    //   } finally {
    //     if (!cancelled) setLoading(false);
    //   }
    // })();
    // return () => { cancelled = true; };
    // // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [reload]);

  // Set to true on the account when the admin creates it. (Your server clears it after the first password change.)
  const mustChangePassword = user?.publicMetadata?.mustChangePassword === true && !dismissed;

  const inside = activity.filter((e) => e.event.event === "DEVICE_ENTER").length;
  const lost = devices.filter((d) => d.lost);
  const unnamed = devices.filter((d) => !hasName(d.name)).length;
  const stats: { label: string; value: number; icon: IconName; tone: string }[] = [
    { label: "My devices", value: devices.length, icon: "laptop", tone: tones.teal },
    { label: "Inside campus now", value: inside, icon: "pin", tone: tones.green },
    { label: "Reported lost", value: lost.length, icon: "warn", tone: lost.length ? tones.red : tones.gray },
  ];

  return (
    <>
      <PageHeader title="My dashboard" sub="Your devices and what happened to them at the gate." />

      {mustChangePassword && (
        <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="min-w-0 flex-1 text-sm"><b>Change your default password.</b> The admin gave you a temporary one. Choose your own so nobody else can sign in as you.</p>
          <div className="flex gap-2">
            <button onClick={() => openUserProfile()} className="btn">Change password</button>
            <button onClick={() => setDismissed(true)} className="btn-secondary">Later</button>
          </div>
        </div>
      )}

      {error && <div className="mb-4"><ErrorNotice message={error} onRetry={() => setReload((n) => n + 1)} /></div>}

      {!loading && !error && lost.length > 0 && (
        <Link href="/student/devices" className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-red-500 bg-red-50 p-4 text-red-900 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-950/60">
          <Icon name="warn" className="h-6 w-6 shrink-0" />
          <span className="min-w-0 flex-1 text-sm">
            <b>{lost.length === 1 ? "1 device is" : `${lost.length} devices are`} reported lost.</b> Guards will stop {lost.length === 1 ? "it" : "them"} at the gate. Found {lost.length === 1 ? "it" : "them"}? Open My devices to tell us.
          </span>
        </Link>
      )}

      {!loading && !error && unnamed > 0 && (
        <Link href="/student/devices" className="mb-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/60">
          <Icon name="laptop" className="h-6 w-6 shrink-0" />
          <span className="min-w-0 flex-1 text-sm"><b>{unnamed === 1 ? "One of your devices has" : `${unnamed} of your devices have`} no name.</b> Give {unnamed === 1 ? "it" : "them"} a name so you can tell them apart.</span>
        </Link>
      )}

      <div className="mb-5 grid grid-cols-3 gap-3 md:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-3 md:p-[18px]">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.tone}`}><Icon name={s.icon} className="h-[22px] w-[22px]" /></span>
            <div>
              {loading ? <Skeleton className="mb-1.5 h-6 w-8" /> : <b className="block text-2xl font-extrabold leading-tight tracking-tight">{s.value}</b>}
              <span className="muted text-[13px] leading-tight">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <section className="card p-5 md:p-[22px]">
          <h2 className="mb-3 text-[16.5px] font-bold">About me</h2>
          {loading || !me ? (
            <div className="flex items-center gap-4"><Skeleton className="h-16 w-16 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/2" /></div></div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <Photo name={me.user.name} src={me.user.img} large />
                <div className="min-w-0">
                  <p className="truncate text-lg font-extrabold leading-tight">{formatName(me.user.name)}</p>
                  <p className="muted text-sm">{me.student.student_id}</p>
                  <p className="muted text-sm">{me.student.department}{me.student.section ? ` · Section ${me.student.section}` : ""}</p>
                </div>
              </div>
              <Link href="/student/profile" className="btn-secondary mt-4">View profile</Link>
            </>
          )}
        </section>

        <section className="card p-5 md:p-[22px]">
          <h2 className="mb-2 text-[16.5px] font-bold">Latest gate activity</h2>
          {loading ? (
            <div role="status" aria-busy="true" className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3"><Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
              ))}
              <span className="sr-only">Loading…</span>
            </div>
          ) : activity.length ? (
            <ul>{activity.map((e) => <GateEventItem key={e.event.id} data={e} />)}</ul>
          ) : (
            !error && <Empty>Your devices haven’t gone through the gate yet.</Empty>
          )}
        </section>
      </div>
    </>
  );
}