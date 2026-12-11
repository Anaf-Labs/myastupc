"use client";

import { useEffect, type FormEvent, type ReactNode } from "react";
import { useAdmin } from "@/lib/admin/store";
import type { Student } from "@/lib/admin/types";
import { cap, dn, fdate, formData } from "@/lib/admin/utils";
import { Avatar, Badge, Empty, Icon, Tile, statusTone } from "./ui";

/** Renders whichever dialog is open. Mounted once in AdminGate. */
export function ModalHost() {
  const { modal, closeModal } = useAdmin();
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [closeModal]);
  if (!modal) return null;
  return (
    <Overlay onClose={closeModal}>
      {modal.type === "student" && <StudentDialog id={modal.id} />}
      {modal.type === "device" && <DeviceDialog owner={modal.owner} />}
      {modal.type === "creds" && <CredentialsDialog student={modal.student} password={modal.password} />}
    </Overlay>
  );
}

function Overlay({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700">
          <Icon name="x" />
        </button>
        {children}
      </div>
    </div>
  );
}

function StudentDialog({ id }: { id: string }) {
  const { db, stu, openModal, closeModal } = useAdmin();
  const s = stu(id);
  if (!s) return null;
  const ds = db.devices.filter((d) => d.owner === s.id);
  const rows: [string, string][] = [["Student code", s.student_code || "None"], ["Department", s.department], ["Username", s.username], ["Email", s.email], ["Phone", s.phone], ["Registered", fdate(s.created_at)]];
  return (
    <>
      <div className="flex items-center gap-3.5 pr-10">
        <Avatar name={s.name} large />
        <div><h2 className="text-xl font-extrabold">{s.name}</h2><small className="muted">{s.student_id}</small></div>
      </div>
      <dl className="my-4 grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
      </dl>
      <h3 className="mb-1 mt-5 text-[14.5px] font-bold">Devices ({ds.length})</h3>
      {ds.length ? (
        <ul>
          {ds.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
              <Tile icon={d.type === "Tablet" ? "tablet" : "laptop"} />
              <span className="min-w-0 flex-1">{dn(d)}<br /><small className="muted">{d.serial}</small></span>
              <Badge tone={statusTone[d.status]}>{cap(d.status)}</Badge>
            </li>
          ))}
        </ul>
      ) : <Empty>No devices yet.</Empty>}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button className="btn" onClick={() => openModal({ type: "device", owner: s.id })}><Icon name="plus" />Add device</button>
        <button className="btn-secondary" onClick={closeModal}>Close</button>
      </div>
    </>
  );
}

function DeviceDialog({ owner }: { owner: string }) {
  const { db, addDevice, closeModal, notify, stu } = useAdmin();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formData(e.currentTarget);
    const error = addDevice(v);
    if (error) return notify(error);
    closeModal();
    notify(`Device added to ${stu(v.owner)?.name}.`);
  };
  return (
    <>
      <h2 className="pr-10 text-xl font-extrabold">Add a device</h2>
      <p className="muted mb-4 mt-1">Link a laptop or tablet to a student.</p>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="field sm:col-span-2">Owner
          <select name="owner" required defaultValue={owner} className="input">
            {db.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.student_id})</option>)}
          </select>
        </label>
        <label className="field">Type<select name="type" className="input"><option>Laptop</option><option>Tablet</option><option>Other</option></select></label>
        <label className="field">Color<input name="color" className="input" /></label>
        <label className="field">Brand<input name="brand" required placeholder="Lenovo" className="input" /></label>
        <label className="field">Model<input name="model" required placeholder="ThinkPad E14" className="input" /></label>
        <label className="field sm:col-span-2">Serial number<input name="serial" required autoComplete="off" className="input" /></label>
        <div className="flex gap-2.5 sm:col-span-2">
          <button className="btn">Save device</button>
          <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
        </div>
      </form>
    </>
  );
}

function CredentialsDialog({ student: s, password }: { student: Student; password: string }) {
  const { openModal, closeModal, notify } = useAdmin();
  const copy = () =>
    navigator.clipboard?.writeText(`Username: ${s.username}\nPassword: ${password}`).then(
      () => notify("Copied"),
      () => notify("Copy blocked. Select the text and copy it by hand."),
    );
  return (
    <>
      <h2 className="pr-10 text-xl font-extrabold">{s.name} is registered</h2>
      <p className="muted mb-4 mt-1">Send these sign-in details to the student. The password is shown only once.</p>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
        <dt className="muted">Username</dt><dd className="select-all font-mono text-lg font-semibold">{s.username}</dd>
        <dt className="muted">Password</dt><dd className="select-all font-mono text-lg font-semibold">{password}</dd>
      </dl>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button className="btn" onClick={copy}>Copy details</button>
        <button className="btn-secondary" onClick={() => openModal({ type: "device", owner: s.id })}>Add a device</button>
        <button className="btn-secondary" onClick={closeModal}>Done</button>
      </div>
    </>
  );
}
