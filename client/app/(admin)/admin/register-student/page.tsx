"use client";

import type { FormEvent } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { Icon } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";
import { formData } from "@/lib/admin/utils";

export default function RegisterStudentPage() {
  const { db, registerStudent, openModal, notify } = useAdmin();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const result = registerStudent(formData(form));
    if ("error" in result) return notify(result.error);
    form.reset();
    openModal({ type: "creds", student: result.student, password: result.password });
  };

  return (
    <>
      <PageHeader title="Register a student" sub="Creates the account and shows the sign-in details once, so you can send them to the student." />
      <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]">
        <label className="field">Full name<input name="name" required autoComplete="off" className="input" /></label>
        <label className="field">Student ID<input name="student_id" required placeholder="UGR/10231/16" autoComplete="off" className="input" /></label>
        <label className="field">Student code<input name="student_code" placeholder="Optional" autoComplete="off" className="input" /></label>
        <label className="field">Department
          <select name="department" required className="input">{db.depts.map((d) => <option key={d.key}>{d.key}</option>)}</select>
        </label>
        <label className="field">Gender
          <select name="gender" className="input"><option value="MALE">Male</option><option value="FEMALE">Female</option></select>
        </label>
        <label className="field">Phone<input name="phone" type="tel" required placeholder="09…" className="input" /></label>
        <label className="field sm:col-span-2">Email<input name="email" type="email" required className="input" /></label>
        <div className="sm:col-span-2"><button className="btn"><Icon name="add" />Register student</button></div>
      </form>
    </>
  );
}