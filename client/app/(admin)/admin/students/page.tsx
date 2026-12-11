"use client";

import Link from "next/link";
import { useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { StudentLink } from "@/components/admin/parts";
import { Avatar, CountPill, Empty, Icon, SearchBox } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";
import { fdate } from "@/lib/admin/utils";

export default function StudentsPage() {
  const { db } = useAdmin();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const rows = db.students.filter(
    (s) => (!dept || s.department === dept) && `${s.name} ${s.student_id} ${s.username} ${s.email}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Students"
        sub={`${db.students.length} registered. Select a name to see details and devices.`}
        action={<Link href="/admin/register-student" className="btn"><Icon name="plus" />Register student</Link>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={q} onChange={setQ} placeholder="Search by name, ID, username or email" />
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department" className="input sm:max-w-[240px]">
          <option value="">All departments</option>
          {db.depts.map((d) => <option key={d.key}>{d.key}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full border-collapse">
          <thead><tr><th className="th">Student</th><th className="th">Department</th><th className="th">Devices</th><th className="th">Registered</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="td"><div className="flex items-center gap-3"><Avatar name={s.name} /><span><StudentLink student={s} /><br /><small className="muted">{s.student_id}</small></span></div></td>
                <td className="td">{s.department}</td>
                <td className="td"><CountPill n={db.devices.filter((d) => d.owner === s.id).length} /></td>
                <td className="td">{fdate(s.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty>No students match your search.</Empty>}
      </div>
    </>
  );
}