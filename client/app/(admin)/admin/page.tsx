"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { LogItem, StudentLink } from "@/components/admin/parts";
import { Avatar, Empty, Icon, tones, type IconName, type Tone } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";

export default function DashboardPage() {
  const { db, onCampus } = useAdmin();
  // Set after mount: reading the clock while rendering breaks static prerendering.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }));
  }, []);
  const onNow = db.devices.filter((d) => onCampus(d.id)).length;
  const flagged = db.devices.filter((d) => d.status !== "ACTIVE").length;
  const noDevice = db.students.filter((s) => !db.devices.some((d) => d.owner === s.id));
  const recent = [...db.log].sort((a, b) => b.at - a.at).slice(0, 6);
  const stats: [string, number, IconName, Tone][] = [
    ["Students", db.students.length, "users", "blue"],
    ["Devices", db.devices.length, "laptop", "teal"],
    ["On campus now", onNow, "pin", "green"],
    ["Lost or blocked", flagged, "warn", "red"],
  ];

  return (
    <>
      <PageHeader title="Dashboard" sub={today ? `${today}. Here’s how things stand.` : "Here’s how things stand."} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map(([label, n, icon, tone]) => (
          <div key={label} className="card flex items-center gap-3 p-4 md:gap-3.5 md:p-[18px]">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl md:h-[46px] md:w-[46px] md:rounded-[13px] ${tones[tone]}`}><Icon name={icon} className="h-[22px] w-[22px]" /></span>
            <div>
              <b className="block text-2xl font-extrabold leading-tight tracking-tight md:text-[28px]">{n}</b>
              <span className="muted text-[13.5px]">{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 md:p-[22px]">
          <h2 className="mb-2 text-[16.5px] font-bold">Recent gate activity</h2>
          {recent.length ? <ul>{recent.map((l) => <LogItem key={l.id} entry={l} />)}</ul> : <Empty>No gate activity yet. Log the first entry on the Gate activity page.</Empty>}
        </section>
        <section className="card p-5 md:p-[22px]">
          <h2 className="mb-2 text-[16.5px] font-bold">Students without a device</h2>
          {noDevice.length ? (
            <ul>
              {noDevice.map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
                  <Avatar name={s.name} />
                  <span><StudentLink student={s} /><br /><small className="muted">{s.student_id}</small></span>
                </li>
              ))}
            </ul>
          ) : <Empty>Every student has at least one device.</Empty>}
        </section>
      </div>
    </>
  );
}