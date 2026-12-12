"use client";

// Shared admin state. It lives in app/admin/layout.tsx, so it survives page navigation.
// Data is kept in localStorage for now. Search for "TODO(api)" to find where to call your backend.

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { DB, Dept, Device, DeviceStatus, Gender, Student } from "./types";
import { KEY, cap, dn, genPassword, seed, toUsername } from "./utils";
import { StudentsType } from "../types";

export type ModalState =
  | null
  | { type: "student"; id: string, student: StudentsType }
  | { type: "device"; owner: string }
  | { type: "creds"; student: Student; password: string };

export interface Store {
  db: DB;
  /** false until the saved data has been loaded in the browser (db is empty until then). */
  ready: boolean;
  stu: (id: string) => Student | undefined;
  dev: (id: string) => Device | undefined;
  onCampus: (deviceId: string) => boolean;
  modal: ModalState;
  openModal: (m: ModalState) => void;
  closeModal: () => void;
  toast: string;
  notify: (m: string) => void;
  registerStudent: (v: Record<string, string>) => { error: string } | { student: Student; password: string };
  addDevice: (v: Record<string, string>) => string | null;
  setDeviceStatus: (d: Device, s: DeviceStatus) => void;
  logEvent: (device: string, type: "IN" | "OUT") => void;
  addDepartment: (v: Record<string, string>) => string | null;
}

/** null only outside <AdminProvider>. */
export const AdminContext = createContext<Store | null>(null);

export function useAdmin(): Store {
  const s = useContext(AdminContext);
  if (!s) throw new Error("useAdmin must be used inside <AdminProvider>");
  return s;
}

// Same on the server and in the browser's first render, so pages can always render (no hydration mismatch).
const EMPTY_DB: DB = { depts: [], students: [], devices: [], log: [] };

export function AdminProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(EMPTY_DB);
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Load after mount so server and client HTML match (no hydration warnings).
  useEffect(() => {
    let data: DB | null = null;
    try {
      const s = localStorage.getItem(KEY);
      if (s) data = JSON.parse(s) as DB;
    } catch {}
    setDb(data ?? seed());
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
  }, [db, ready]);

  const notify = (m: string) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 3500);
  };

  const make = (d: DB): Store => ({
    db: d,
    ready,
    stu: (id) => d.students.find((s) => s.id === id),
    dev: (id) => d.devices.find((x) => x.id === id),
    onCampus: (id) => d.log.filter((l) => l.device === id).sort((a, b) => b.at - a.at)[0]?.type === "IN",
    modal, openModal: setModal, closeModal: () => setModal(null),
    toast, notify,

    registerStudent: (v) => {
      if (d.students.some((s) => s.student_id.toLowerCase() === v.student_id.toLowerCase() && s.student_code === v.student_code))
        return { error: "A student with this ID and code is already registered." };
      if (d.students.some((s) => s.email.toLowerCase() === v.email.toLowerCase())) return { error: "This email is already in use." };
      const student: Student = { id: crypto.randomUUID(), name: v.name, student_id: v.student_id, student_code: v.student_code, department: v.department, gender: v.gender as Gender, email: v.email, phone: v.phone, username: toUsername(v.student_id), created_at: Date.now() };
      // TODO(api): create the Clerk user + app.users + app.student_profiles on the server and set the default password there.
      setDb({ ...d, students: [...d.students, student] });
      return { student, password: genPassword() };
    },
    addDevice: (v) => {
      if (d.devices.some((x) => x.serial.toLowerCase() === v.serial.toLowerCase())) return "A device with this serial number already exists.";
      // TODO(api): POST the device to your backend
      setDb({ ...d, devices: [...d.devices, { id: crypto.randomUUID(), owner: v.owner, type: v.type, brand: v.brand, model: v.model, serial: v.serial, color: v.color, status: "ACTIVE", created_at: Date.now() }] });
      return null;
    },
    setDeviceStatus: (dev, status) => {
      // TODO(api): PATCH the device status
      setDb({ ...d, devices: d.devices.map((x) => (x.id === dev.id ? { ...x, status } : x)) });
      notify(`${dn(dev)} is now ${cap(status).toLowerCase()}.`);
    },
    logEvent: (device, type) => {
      // TODO(api): POST the gate event
      setDb({ ...d, log: [...d.log, { id: crypto.randomUUID(), device, type, at: Date.now() }] });
      notify("Event logged.");
    },
    addDepartment: (v) => {
      if (d.depts.some((x) => x.key.toLowerCase() === v.key.toLowerCase())) return "This department already exists.";
      // TODO(api): POST the department
      const dept: Dept = { key: v.key, description: v.description };
      setDb({ ...d, depts: [...d.depts, dept] });
      return null;
    },
  });

  return <AdminContext.Provider value={make(db)}>{children}</AdminContext.Provider>;
}