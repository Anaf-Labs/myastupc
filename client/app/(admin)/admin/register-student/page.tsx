"use client";

import { ChangeEvent, useState, type FormEvent } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { Icon } from "@/components/admin/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@clerk/nextjs";
import ErrorNotice from "@/components/ErrorNotice";
import SuccessCard from "@/components/SuccessCard";
import PageLoader from "@/components/loading/PageLoader";

const Departments = ["PRE-ENGINEERING", "PRE-SCIENCE"];

const EMPTY = {
  id: "",
  email: "",
  name: "",
  phone: "",
  gender: "MALE",              // a real starting value, so the select and the state always agree
  section: "",
  department: Departments[0],
};
type FormData = typeof EMPTY;

interface RegisterStudentBody {
  credentials?: { username: string; password: string };
}

export default function RegisterStudentPage() {
  const { getToken } = useAuth();

  const [data, setData] = useState<FormData>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ values: FormData; credentials?: RegisterStudentBody["credentials"] } | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name=="phone" && value !== "" && !/^\d+$/.test(value))
      return;
    setData(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading)
      return;
    setError("");
    try {
      setLoading(true);
      const req = await api<RegisterStudentBody>("/api/v1/admin/student", { method: "POST", token: await getToken(), body: data });
      setDone({ values: data, credentials: req.data?.credentials });
      setData(EMPTY);
    } catch(error) {
      setError(errorMessage(error));
      console.log(errorMessage(error));
    } finally {
      setLoading(false);
    };
  };

  if (done) {
    const v = done.values;
    const c = done.credentials;
    return (
      <>
        <PageHeader title="Student registered" sub="The account is ready to use." />
        <SuccessCard
          title={`${v.name} is registered`}
          message={c ? "Send the sign-in details below to the student. The password is shown only once." : "The student’s account has been created."}
          details={[
            { label: "Full name", value: v.name },
            { label: "Student ID", value: v.id },
            { label: "Department", value: v.department },
            { label: "Gender", value: v.gender === "MALE" ? "Male" : "Female" },
            { label: "Phone", value: v.phone },
            { label: "Email", value: v.email },
          ]}
          secrets={c && [{ label: "Username", value: c.username }, { label: "Password", value: c.password, mask: true }]}
          secretsNote="Copy these now. They won’t be shown again."
          actions={[
            { label: "Register another student", icon: "add", onClick: () => setDone(null) },
            { label: "View students", href: `/admin/students?id=${v.id.toUpperCase()}`, variant: "secondary" },
          ]}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Register a student" sub="Creates the account and shows the sign-in details once, so you can send them to the student." />
      {loading && <PageLoader fullscreen title="Registering student" message="Creating the account. This can take a few seconds." />}
      {
        error && <ErrorNotice message={error} />
      }
      <form onSubmit={handleSubmit} className="card grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]">
        <label className="field">
          <span>
            Full name <span className="text-red-700">*</span>
          </span>
          <input name="name" value={data.name} onChange={handleChange} required autoComplete="off" className="input" />
        </label>
        <label className="field">
          <span>
            Student ID <span className="text-red-700">*</span>
          </span>
          <input name="id" value={data.id} onChange={handleChange} required placeholder="UGR/10231/16" autoComplete="off" className="input" />
        </label>
        {/* <label className="field">
          <span>
            Student code <span className="text-red-700">*</span>
          </span>
          <input name="student_code" placeholder="Optional" autoComplete="off" className="input" />
        </label> */}
        <label className="field">
          <span>
            Department <span className="text-red-700">*</span>
          </span>
          <select name="department" value={data.department} onChange={handleChange} required className="input">
            {Departments.map((d) => <option key={d}>{d}</option>)}</select>
        </label>
        <label className="field">
          <span>
            Student Section <span className="text-red-700">*</span>
          </span>
          <input name="section" value={data.section} onChange={handleChange} required autoComplete="off" className="input" />
        </label>
        <label className="field">
          <span>
            Gender <span className="text-red-700">*</span>
          </span>
          <select name="gender" className="input" value={data.gender} onChange={handleChange}>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </label>
        <label className="field">
          <span>
            Phone <span className="text-red-700">*</span>
          </span>
          <input name="phone" type="tel" value={data.phone} onChange={handleChange} required placeholder="09…" className="input" />
        </label>
        <label className="field sm:col-span-2">
          <span>
            Email <span className="text-red-700">*</span>
          </span>
          <input name="email" type="email" value={data.email} onChange={handleChange} required className="input" />
        </label>
        <div className="sm:col-span-2"><button className="btn"><Icon name="add" />Register student</button></div>
      </form>
    </>
  );
}