"use client";

import { useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { StudentLink } from "@/components/admin/parts";
import { Avatar, Badge, Empty, Icon, SearchBox, Tile, statusTone, tones } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";
import type { DeviceStatus } from "@/lib/admin/types";
import { cap, dn } from "@/lib/admin/utils";

export default function DevicesPage() {
  const { db, stu, onCampus, openModal, setDeviceStatus } = useAdmin();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const rows = db.devices.filter(
    (d) => (!status || d.status === status) && `${dn(d)} ${d.serial} ${stu(d.owner)?.name} ${stu(d.owner)?.student_id}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Devices"
        sub={`${db.devices.length} registered across ${new Set(db.devices.map((d) => d.owner)).size} students.`}
        action={<button onClick={() => openModal({ type: "device", owner: "" })} className="btn"><Icon name="plus" />Add device</button>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={q} onChange={setQ} placeholder="Search by brand, model, serial or owner" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="input sm:max-w-[220px]">
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="LOST">Lost</option><option value="BLOCKED">Blocked</option>
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full border-collapse">
          <thead><tr><th className="th">Device</th><th className="th">Owner</th><th className="th">Location</th><th className="th">Status</th></tr></thead>
          <tbody>
            {rows.map((d) => {
              const owner = stu(d.owner);
              return (
                <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="td"><div className="flex items-center gap-3"><Tile icon={d.type === "Tablet" ? "tablet" : "laptop"} /><span><b>{dn(d)}</b><br /><small className="muted">{d.serial}{d.color && ` · ${d.color}`}</small></span></div></td>
                  <td className="td">{owner && <div className="flex items-center gap-3"><Avatar name={owner.name} /><StudentLink student={owner} /></div>}</td>
                  <td className="td">{onCampus(d.id) ? <Badge tone={tones.green}>On campus</Badge> : <Badge tone={tones.gray}>Outside</Badge>}</td>
                  <td className="td">
                    <select value={d.status} onChange={(e) => setDeviceStatus(d, e.target.value as DeviceStatus)} aria-label={`Status of ${dn(d)}`}
                      className={`cursor-pointer rounded-full border-0 px-3 py-1 text-[13px] font-bold ${statusTone[d.status]}`}>
                      {(["ACTIVE", "LOST", "BLOCKED"] as const).map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <Empty>No devices match your search.</Empty>}
      </div>
    </>
  );
}