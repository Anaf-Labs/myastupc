"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { Avatar, CountPill, Empty, Icon, SearchBox } from "@/components/admin/ui";
import { fdate } from "@/lib/admin/utils";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@clerk/nextjs"; 
import ErrorNotice from "@/components/ErrorNotice";
import PageLoader from "@/components/loading/PageLoader";
import StudentModal from "@/components/admin/StudentModal";
import { DepartmentsType, StudentsType } from "@/lib/types";
import AddDeviceModal from "@/components/admin/AddDeviceModal";
import { formatName } from "@/lib/helper";

export interface GetStudentsType {
  count: number;
  students: StudentsType[];
  departments: DepartmentsType[];
};

export default function StudentsPage() {
  const { getToken } = useAuth();
  
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<StudentsType[]>([]);
  const [departments, setDepartments] = useState<DepartmentsType[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentsType | null>(null);
  const [deviceModalStudent, setDeviceModalStudent] = useState<StudentsType | null>(null);
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);

  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const rows = students.filter(
    (s) => (!dept || s.department === dept) && `${s.name} ${s.student_id} ${s.username} ${s.email}`.toLowerCase().includes(q.toLowerCase()),
  );

  const getStudents = async () => {
    if (loading) return;
    setError("");
    try {
      setLoading(true)
      const req = await api<GetStudentsType>("/api/v1/admin/student", { token: await getToken() });
      setStudents(req.data.students);
      setDepartments(req.data.departments);
    } catch (error) {
      setError(errorMessage(error));
      console.log(errorMessage(error));
    } finally {
      setLoading(false);
    };
  };

  useEffect(() => {
    getStudents()
  }, []);

  if (loading&&!students.length)
    return <PageLoader title="Loading students" message="Fetching the student list..." />

  return (
    <>
      <PageHeader
        title="Students"
        sub={`${students.length} registered. Select a name to see details and devices.`}
        action={<Link href="/admin/register-student" className="btn"><Icon name="plus" />Register student</Link>}
      />

      {
        error && <ErrorNotice message={error} onRetry={getStudents} />
      }

      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={q} onChange={setQ} placeholder="Search by name, ID, username or email" />
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department" className="input sm:max-w-[240px]">
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.key}>{d.key}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full border-collapse">
          <thead><tr><th className="th">Student</th><th className="th">Department</th><th className="th">Devices</th><th className="th">Registered</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.student_id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="td">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} />
                      <span>
                        <button onClick={() => setSelectedStudent(s)} className="link-btn cursor-pointer">{formatName(s.name)}</button>
                        <br />
                        <small className="muted">{s.student_id}</small>
                      </span>
                  </div>
                </td>
                <td className="td">{s.department}</td>
                <td className="td"><CountPill n={s.devices.length} /></td>
                <td className="td">{s.created_at ? fdate(new Date(s.created_at).getTime()) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty>No students match your search.</Empty>}
      </div>
      <StudentModal student={selectedStudent} onClose={() => setSelectedStudent(null)} onAddDevice={(stu) => { setSelectedStudent(null); setDeviceModalStudent(stu); setAddDeviceOpen(true); }}  />

      <AddDeviceModal open={addDeviceOpen} students={students} defaultStudent={deviceModalStudent} onClose={() => setAddDeviceOpen(false)} onSubmit={async (payload) => { console.log("New device:", payload); }} />
    </>
  );
};