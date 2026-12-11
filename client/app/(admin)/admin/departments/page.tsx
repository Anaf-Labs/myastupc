"use client";

import type { FormEvent } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { CountPill, Icon } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";
import { formData } from "@/lib/admin/utils";

export default function DepartmentsPage() {
  const { db, addDepartment, notify } = useAdmin();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const error = addDepartment(formData(form));
    if (error) return notify(error);
    form.reset();
    notify("Department added.");
  };

  return (
    <>
      <PageHeader title="Departments" sub="Students choose from these when they register." />
      <div className="card mb-5 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead><tr><th className="th">Name</th><th className="th">Description</th><th className="th">Students</th></tr></thead>
          <tbody>
            {db.depts.map((d) => (
              <tr key={d.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="td"><b>{d.key}</b></td>
                <td className="td">{d.description || <small className="muted">No description</small>}</td>
                <td className="td"><CountPill n={db.students.filter((s) => s.department === d.key).length} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]">
        <label className="field">Name<input name="key" required className="input" /></label>
        <label className="field">Description<input name="description" className="input" /></label>
        <div className="sm:col-span-2"><button className="btn"><Icon name="plus" />Add department</button></div>
      </form>
    </>
  );
}