"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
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
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface GetStudentsType {
  count: number;
  students: StudentsType[];
  departments: DepartmentsType[];
};

// useSearchParams() must sit under a <Suspense> boundary, otherwise `next build` fails for this page.
export default function StudentsPage() {
  return (
    <Suspense fallback={<PageLoader title="Loading students" message="Fetching the student list..." />}>
      <StudentsContent />
    </Suspense>
  );
};

function StudentsContent() {
  const { getToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<StudentsType[]>([]);
  const [departments, setDepartments] = useState<DepartmentsType[]>([]);
  const [deviceModalStudent, setDeviceModalStudent] = useState<StudentsType | null>(null);
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);

  const selectedId = searchParams.get("id");
  const selectedStudent = students.find((s) => s.student_id === selectedId) ?? null;

  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const rows = students.filter(
    (s) => (!dept || s.department === dept) && `${s.name} ${s.student_id} ${s.username} ${s.email}`.toLowerCase().includes(q.toLowerCase()),
  );

  const openStudent = (s: StudentsType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("id", s.student_id); // URLSearchParams encodes the slashes for us
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const closeStudent = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("id");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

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

  // If the link points to a student that doesn't exist, drop the bad ?id= once the list has loaded.
  useEffect(() => {
    // if (selectedId && students.length && !loading && !selectedStudent) closeStudent();
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, students, loading]);

  const submitDevice = async ({id, name, model, serialNumber}: { id: string; name: string; model: string; serialNumber: string; }) => {
    const req = await api("/api/v1/admin/device", {method: "POST", token: await getToken(), body: {id, model, name, serialNumber}});
    return req;
  };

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
                        <button onClick={() => openStudent(s)} className="link-btn cursor-pointer">{formatName(s.name)}</button>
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
      <StudentModal student={selectedStudent} onClose={closeStudent} onAddDevice={(stu) => { closeStudent(); setDeviceModalStudent(stu); setAddDeviceOpen(true); }}  />

      <AddDeviceModal open={addDeviceOpen} students={students} defaultStudent={deviceModalStudent} onClose={() => setAddDeviceOpen(false)} onSubmit={submitDevice} />
    </>
  );
};