"use client";

// app/admin/page.tsx — ASTU PC Tracker admin (Next.js App Router + Tailwind CSS)
// Data is kept in localStorage for now. Search for "TODO(api)" to find where to call your backend.

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { UserButton, useUser } from "@clerk/nextjs";

/* ---------- types (mirror your app.* tables) ---------- */
type Gender = "MALE" | "FEMALE";
type DeviceStatus = "ACTIVE" | "LOST" | "BLOCKED";
type View = "dashboard" | "students" | "register" | "devices" | "activity" | "departments";
interface Dept { key: string; description: string }
interface Student { id: string; name: string; student_id: string; student_code: string; department: string; gender: Gender; email: string; phone: string; username: string; created_at: number }
interface Device { id: string; owner: string; type: string; brand: string; model: string; serial: string; color: string; status: DeviceStatus; created_at: number }
interface LogEntry { id: string; device: string; type: "IN" | "OUT"; at: number }
interface DB { depts: Dept[]; students: Student[]; devices: Device[]; log: LogEntry[] }
type ModalState = null | { type: "student"; id: string } | { type: "device"; owner: string } | { type: "creds"; student: Student; password: string };

/* ---------- helpers ---------- */
const KEY = "astu-pc-tracker-admin-v1";
const toUsername = (id: string) => id.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
const fdate = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const ftime = (t: number) => new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const cap = (s: string) => s[0] + s.slice(1).toLowerCase();
const dn = (d: Device) => `${d.brand} ${d.model}`;
const formData = (f: HTMLFormElement) =>
  Object.fromEntries(Array.from(new FormData(f), ([k, v]) => [k, String(v).trim()])) as Record<string, string>;
function genPassword() {
  const c = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const a = new Uint32Array(10);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => c[n % c.length]).join("");
}
function seed(): DB {
  const n = Date.now(), D = 864e5, H = 36e5, id = () => crypto.randomUUID();
  const depts: Dept[] = [["Pre-Engineering", "First-year common program"], ["Computer Science and Engineering", ""], ["Software Engineering", ""], ["Electrical Power and Control Engineering", ""], ["Mechanical Engineering", ""], ["Civil Engineering", ""]].map(([key, description]) => ({ key, description }));
  const rows: [string, string, Gender, string][] = [["Abel Tesfaye", "UGR/10231/16", "MALE", "Pre-Engineering"], ["Hana Girma", "UGR/10244/16", "FEMALE", "Pre-Engineering"], ["Dawit Alemu", "UGR/08812/15", "MALE", "Software Engineering"], ["Selam Bekele", "UGR/09127/15", "FEMALE", "Computer Science and Engineering"], ["Kebede Worku", "UGR/07650/14", "MALE", "Mechanical Engineering"], ["Meron Haile", "UGR/07702/14", "FEMALE", "Civil Engineering"]];
  const students: Student[] = rows.map(([name, sid, gender, department], i) => ({ id: id(), name, student_id: sid, student_code: `C-${1021 + i}`, department, gender, email: `${name.split(" ")[0].toLowerCase()}@example.com`, phone: `09110000${10 + i}`, username: toUsername(sid), created_at: n - (30 - i * 4) * D }));
  const dv: [number, string, string, string, string, string, DeviceStatus][] = [[0, "Laptop", "Lenovo", "ThinkPad E14", "PF3K81A2", "Black", "ACTIVE"], [1, "Laptop", "HP", "ProBook 450", "5CD2214XQ", "Silver", "ACTIVE"], [2, "Laptop", "Dell", "Latitude 5420", "7HT29B3", "Grey", "ACTIVE"], [2, "Tablet", "Samsung", "Galaxy Tab A8", "R52T40LK9", "Grey", "ACTIVE"], [3, "Laptop", "Acer", "Aspire 5", "NXHZ4EX00", "Silver", "LOST"], [4, "Laptop", "Asus", "VivoBook 15", "M9N0CV1", "Blue", "BLOCKED"]];
  const devices: Device[] = dv.map(([o, type, brand, model, serial, color, status]) => ({ id: id(), owner: students[o].id, type, brand, model, serial, color, status, created_at: n - 20 * D }));
  const ev: [number, "IN" | "OUT", number][] = [[0, "IN", 5], [1, "IN", 4], [2, "IN", 3], [3, "IN", 2], [1, "OUT", 1]];
  const log: LogEntry[] = ev.map(([d, type, ago]) => ({ id: id(), device: devices[d].id, type, at: n - ago * H }));
  return { depts, students, devices, log };
}

/* ---------- shared styles ---------- */
const mut = "text-slate-500 dark:text-slate-400";
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";
const inp = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900";
const btn = "inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300";
const btn2 = "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800";
const th = "bg-slate-50 px-4 py-3 text-left text-[13px] font-semibold text-slate-500 dark:bg-slate-800/50 dark:text-slate-400";
const td = "whitespace-nowrap border-t border-slate-100 px-4 py-3 dark:border-slate-800";
const link = "text-left font-semibold hover:text-teal-600 hover:underline dark:hover:text-teal-300";
const label = "grid gap-1.5 text-[13.5px] font-semibold";
const tones = {
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  green: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  gray: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};
const statusTone: Record<DeviceStatus, string> = { ACTIVE: tones.green, LOST: tones.red, BLOCKED: tones.amber };
const avatarTones = [
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300", "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300", "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300", "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
];

/* ---------- small components ---------- */
type IconName = "dash" | "users" | "add" | "laptop" | "tablet" | "log" | "dept" | "search" | "pin" | "warn" | "x" | "plus" | "in" | "out";
const paths: Record<IconName, ReactNode> = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M21 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  add: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  laptop: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M2 20h20" /></>,
  tablet: <><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></>,
  log: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  dept: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
  pin: <><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  warn: <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  plus: <path d="M12 5v14M5 12h14" />,
  in: <path d="M17 7 7 17M16 17H7V8" />,
  out: <path d="M7 17 17 7M8 7h9v9" />,
};
function Icon({ name, className = "h-[18px] w-[18px]" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
function Avatar({ name, large }: { name: string; large?: boolean }) {
  const h = Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <span className={`grid shrink-0 place-items-center rounded-full font-bold ${large ? "h-14 w-14 text-lg" : "h-9 w-9 text-[13px]"} ${avatarTones[h % avatarTones.length]}`}>{initials}</span>;
}
function Tile({ icon, tone = "gray" }: { icon: IconName; tone?: keyof typeof tones }) {
  return <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ${tones[tone]}`}><Icon name={icon} /></span>;
}
function Badge({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${tone}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>;
}
function Header({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight md:text-[27px]">{title}</h1>
        <p className={`mt-1 ${mut}`}>{sub}</p>
      </div>
      {action}
    </header>
  );
}
const Empty = ({ children }: { children: ReactNode }) => <p className={`px-1 py-5 text-center ${mut}`}>{children}</p>;
function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative min-w-[240px] flex-1">
      <Icon name="search" className={`pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 ${mut}`} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${inp} pl-10`} />
    </label>
  );
}

const NAV: { v: View; label: string; short: string; icon: IconName }[] = [
  { v: "dashboard", label: "Dashboard", short: "Home", icon: "dash" },
  { v: "students", label: "Students", short: "Students", icon: "users" },
  { v: "register", label: "Register student", short: "Register", icon: "add" },
  { v: "devices", label: "Devices", short: "Devices", icon: "laptop" },
  { v: "activity", label: "Gate activity", short: "Gate", icon: "log" },
  { v: "departments", label: "Departments", short: "Depts", icon: "dept" },
];

/* ---------- page ---------- */
export default function AdminPage() {
  const [db, setDb] = useState<DB | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { user, isLoaded } = useUser();
  const fullName = user?.fullName ?? user?.username ?? "Administrator";
  const firstName = user?.firstName ?? user?.username ?? "there";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";

  // Load after mount so server and client HTML match (no hydration warnings).
  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return setDb(JSON.parse(s) as DB);
    } catch {}
    setDb(seed());
  }, []);
  useEffect(() => {
    if (db) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
  }, [db]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setModal(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  if (!db) return <div className="min-h-screen bg-slate-100 dark:bg-slate-950" />;

  const stu = (id: string) => db.students.find((s) => s.id === id);
  const dev = (id: string) => db.devices.find((d) => d.id === id);
  const onCampus = (id: string) => db.log.filter((l) => l.device === id).sort((a, b) => b.at - a.at)[0]?.type === "IN";
  const notify = (m: string) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 3500); };
  const go = (v: View) => { setView(v); setQ(""); setF(""); };
  const ql = q.toLowerCase();

  /* actions — TODO(api): replace each setDb call with a request to your backend */
  const registerStudent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, v = formData(form);
    if (db.students.some((s) => s.student_id.toLowerCase() === v.student_id.toLowerCase() && s.student_code === v.student_code)) return notify("A student with this ID and code is already registered.");
    if (db.students.some((s) => s.email.toLowerCase() === v.email.toLowerCase())) return notify("This email is already in use.");
    const student: Student = { id: crypto.randomUUID(), name: v.name, student_id: v.student_id, student_code: v.student_code, department: v.department, gender: v.gender as Gender, email: v.email, phone: v.phone, username: toUsername(v.student_id), created_at: Date.now() };
    // TODO(api): create the Clerk user + app.users + app.student_profiles on the server, and set the default password there.
    setDb({ ...db, students: [...db.students, student] });
    form.reset();
    setModal({ type: "creds", student, password: genPassword() });
  };
  const saveDevice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formData(e.currentTarget);
    if (db.devices.some((d) => d.serial.toLowerCase() === v.serial.toLowerCase())) return notify("A device with this serial number already exists.");
    setDb({ ...db, devices: [...db.devices, { id: crypto.randomUUID(), owner: v.owner, type: v.type, brand: v.brand, model: v.model, serial: v.serial, color: v.color, status: "ACTIVE", created_at: Date.now() }] });
    setModal(null);
    notify(`Device added to ${stu(v.owner)?.name}.`);
  };
  const setStatus = (d: Device, status: DeviceStatus) => {
    setDb({ ...db, devices: db.devices.map((x) => (x.id === d.id ? { ...x, status } : x)) });
    notify(`${dn(d)} is now ${status.toLowerCase()}.`);
  };
  const logEvent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formData(e.currentTarget);
    setDb({ ...db, log: [...db.log, { id: crypto.randomUUID(), device: v.device, type: v.type as "IN" | "OUT", at: Date.now() }] });
    notify("Event logged.");
  };
  const addDept = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, v = formData(form);
    if (db.depts.some((d) => d.key.toLowerCase() === v.key.toLowerCase())) return notify("This department already exists.");
    setDb({ ...db, depts: [...db.depts, { key: v.key, description: v.description }] });
    form.reset();
    notify("Department added.");
  };
  const copyCreds = (s: Student, pw: string) =>
    navigator.clipboard?.writeText(`Username: ${s.username}\nPassword: ${pw}`).then(() => notify("Copied"), () => notify("Copy blocked. Select the text and copy it by hand."));

  /* small view pieces */
  const deptOptions = db.depts.map((d) => <option key={d.key}>{d.key}</option>);
  const logRow = (l: LogEntry) => {
    const d = dev(l.device), isIn = l.type === "IN";
    return (
      <li key={l.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
        <Tile icon={isIn ? "in" : "out"} tone={isIn ? "green" : "gray"} />
        <span className="min-w-0 flex-1"><b>{d ? dn(d) : "Removed device"}</b> {isIn ? "entered" : "left"} campus<br /><small className={mut}>{d && stu(d.owner)?.name}</small></span>
        <time className={`text-[13px] ${mut}`}>{ftime(l.at)}</time>
      </li>
    );
  };
  const studentLink = (s: Student) => <button onClick={() => setModal({ type: "student", id: s.id })} className={link}>{s.name}</button>;

  /* views */
  const dashboard = () => {
    const onNow = db.devices.filter((d) => onCampus(d.id)).length;
    const flagged = db.devices.filter((d) => d.status !== "ACTIVE").length;
    const none = db.students.filter((s) => !db.devices.some((d) => d.owner === s.id));
    const recent = [...db.log].sort((a, b) => b.at - a.at).slice(0, 6);
    const stats: [string, number, IconName, keyof typeof tones][] = [["Students", db.students.length, "users", "blue"], ["Devices", db.devices.length, "laptop", "teal"], ["On campus now", onNow, "pin", "green"], ["Lost or blocked", flagged, "warn", "red"]];
    return (
      <>
        <Header title="Dashboard" sub={`${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}. Here’s how things stand.`} />
        <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {stats.map(([l, n, i, t]) => (
            <div key={l} className={`${card} flex items-center gap-3 p-4 md:gap-3.5 md:p-[18px]`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl md:h-[46px] md:w-[46px] md:rounded-[13px] ${tones[t]}`}><Icon name={i} className="h-[22px] w-[22px]" /></span>
              <div><b className="block text-2xl font-extrabold leading-tight tracking-tight md:text-[28px]">{n}</b><span className={`text-[13.5px] ${mut}`}>{l}</span></div>
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={`${card} p-5 md:p-[22px]`}>
            <h2 className="mb-2 text-[16.5px] font-bold">Recent gate activity</h2>
            {recent.length ? <ul>{recent.map(logRow)}</ul> : <Empty>No gate activity yet. Log the first entry on the Gate activity page.</Empty>}
          </section>
          <section className={`${card} p-5 md:p-[22px]`}>
            <h2 className="mb-2 text-[16.5px] font-bold">Students without a device</h2>
            {none.length ? (
              <ul>{none.map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
                  <Avatar name={s.name} /><span>{studentLink(s)}<br /><small className={mut}>{s.student_id}</small></span>
                </li>
              ))}</ul>
            ) : <Empty>Every student has at least one device.</Empty>}
          </section>
        </div>
      </>
    );
  };

  const students = () => {
    const rows = db.students.filter((s) => (!f || s.department === f) && `${s.name} ${s.student_id} ${s.username} ${s.email}`.toLowerCase().includes(ql));
    return (
      <>
        <Header title="Students" sub={`${db.students.length} registered. Select a name to see details and devices.`} action={<button onClick={() => go("register")} className={btn}><Icon name="plus" />Register student</button>} />
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBox value={q} onChange={setQ} placeholder="Search by name, ID, username or email" />
          <select value={f} onChange={(e) => setF(e.target.value)} aria-label="Filter by department" className={`${inp} sm:max-w-[240px]`}>
            <option value="">All departments</option>{deptOptions}
          </select>
        </div>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full border-collapse">
            <thead><tr><th className={th}>Student</th><th className={th}>Department</th><th className={th}>Devices</th><th className={th}>Registered</th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className={td}><div className="flex items-center gap-3"><Avatar name={s.name} /><span>{studentLink(s)}<br /><small className={mut}>{s.student_id}</small></span></div></td>
                  <td className={td}>{s.department}</td>
                  <td className={td}><span className="inline-block min-w-7 rounded-full bg-slate-100 px-2.5 py-0.5 text-center text-[13px] font-bold dark:bg-slate-800">{db.devices.filter((d) => d.owner === s.id).length}</span></td>
                  <td className={td}>{fdate(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <Empty>No students match your search.</Empty>}
        </div>
      </>
    );
  };

  const devices = () => {
    const rows = db.devices.filter((d) => (!f || d.status === f) && `${dn(d)} ${d.serial} ${stu(d.owner)?.name} ${stu(d.owner)?.student_id}`.toLowerCase().includes(ql));
    return (
      <>
        <Header title="Devices" sub={`${db.devices.length} registered across ${new Set(db.devices.map((d) => d.owner)).size} students.`} action={<button onClick={() => setModal({ type: "device", owner: "" })} className={btn}><Icon name="plus" />Add device</button>} />
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBox value={q} onChange={setQ} placeholder="Search by brand, model, serial or owner" />
          <select value={f} onChange={(e) => setF(e.target.value)} aria-label="Filter by status" className={`${inp} sm:max-w-[220px]`}>
            <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="LOST">Lost</option><option value="BLOCKED">Blocked</option>
          </select>
        </div>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full border-collapse">
            <thead><tr><th className={th}>Device</th><th className={th}>Owner</th><th className={th}>Location</th><th className={th}>Status</th></tr></thead>
            <tbody>
              {rows.map((d) => {
                const o = stu(d.owner);
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className={td}><div className="flex items-center gap-3"><Tile icon={d.type === "Tablet" ? "tablet" : "laptop"} /><span><b>{dn(d)}</b><br /><small className={mut}>{d.serial}{d.color && ` · ${d.color}`}</small></span></div></td>
                    <td className={td}>{o && <div className="flex items-center gap-3"><Avatar name={o.name} />{studentLink(o)}</div>}</td>
                    <td className={td}>{onCampus(d.id) ? <Badge tone={tones.green}>On campus</Badge> : <Badge tone={tones.gray}>Outside</Badge>}</td>
                    <td className={td}>
                      <select value={d.status} onChange={(e) => setStatus(d, e.target.value as DeviceStatus)} aria-label={`Status of ${dn(d)}`} className={`cursor-pointer rounded-full border-0 px-3 py-1 text-[13px] font-bold ${statusTone[d.status]}`}>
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
  };

  const register = () => (
    <>
      <Header title="Register a student" sub="Creates the account and shows the sign-in details once, so you can send them to the student." />
      <form onSubmit={registerStudent} className={`${card} grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]`}>
        <label className={label}>Full name<input name="name" required autoComplete="off" className={inp} /></label>
        <label className={label}>Student ID<input name="student_id" required placeholder="UGR/10231/16" autoComplete="off" className={inp} /></label>
        <label className={label}>Student code<input name="student_code" placeholder="Optional" autoComplete="off" className={inp} /></label>
        <label className={label}>Department<select name="department" required className={inp}>{deptOptions}</select></label>
        <label className={label}>Gender<select name="gender" className={inp}><option value="MALE">Male</option><option value="FEMALE">Female</option></select></label>
        <label className={label}>Phone<input name="phone" type="tel" required placeholder="09…" className={inp} /></label>
        <label className={`${label} sm:col-span-2`}>Email<input name="email" type="email" required className={inp} /></label>
        <div className="sm:col-span-2"><button className={btn}><Icon name="add" />Register student</button></div>
      </form>
    </>
  );

  const activity = () => {
    const rows = [...db.log].sort((a, b) => b.at - a.at).slice(0, 40);
    return (
      <>
        <Header title="Gate activity" sub="Record devices entering or leaving campus." />
        <form onSubmit={logEvent} className={`${card} mb-5 grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]`}>
          <label className={label}>Device<select name="device" required className={inp}>{db.devices.map((d) => <option key={d.id} value={d.id}>{dn(d)} ({stu(d.owner)?.name})</option>)}</select></label>
          <label className={label}>Event<select name="type" className={inp}><option value="IN">Entering campus</option><option value="OUT">Leaving campus</option></select></label>
          <div className="sm:col-span-2"><button className={btn}><Icon name="log" />Log event</button></div>
        </form>
        <section className={`${card} p-5 md:p-[22px]`}>
          <h2 className="mb-2 text-[16.5px] font-bold">History</h2>
          {rows.length ? <ul>{rows.map(logRow)}</ul> : <Empty>Nothing logged yet.</Empty>}
        </section>
      </>
    );
  };

  const departments = () => (
    <>
      <Header title="Departments" sub="Students choose from these when they register." />
      <div className={`${card} mb-5 overflow-x-auto`}>
        <table className="w-full border-collapse">
          <thead><tr><th className={th}>Name</th><th className={th}>Description</th><th className={th}>Students</th></tr></thead>
          <tbody>
            {db.depts.map((d) => (
              <tr key={d.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className={td}><b>{d.key}</b></td>
                <td className={td}>{d.description || <small className={mut}>No description</small>}</td>
                <td className={td}><span className="inline-block min-w-7 rounded-full bg-slate-100 px-2.5 py-0.5 text-center text-[13px] font-bold dark:bg-slate-800">{db.students.filter((s) => s.department === d.key).length}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={addDept} className={`${card} grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]`}>
        <label className={label}>Name<input name="key" required className={inp} /></label>
        <label className={label}>Description<input name="description" className={inp} /></label>
        <div className="sm:col-span-2"><button className={btn}><Icon name="plus" />Add department</button></div>
      </form>
    </>
  );

  const views: Record<View, () => ReactNode> = { dashboard, students, register, devices, activity, departments };

  /* modal content */
  const modalBody = () => {
    if (!modal) return null;
    if (modal.type === "student") {
      const s = stu(modal.id);
      if (!s) return null;
      const ds = db.devices.filter((d) => d.owner === s.id);
      const rows: [string, string][] = [["Student code", s.student_code || "None"], ["Department", s.department], ["Username", s.username], ["Email", s.email], ["Phone", s.phone], ["Registered", fdate(s.created_at)]];
      return (
        <>
          <div className="flex items-center gap-3.5 pr-10"><Avatar name={s.name} large /><div><h2 className="text-xl font-extrabold">{s.name}</h2><small className={mut}>{s.student_id}</small></div></div>
          <dl className="my-4 grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2">
            {rows.map(([k, v]) => <div key={k} className="contents"><dt className={mut}>{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
          <h3 className="mb-1 mt-5 text-[14.5px] font-bold">Devices ({ds.length})</h3>
          {ds.length ? (
            <ul>{ds.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
                <Tile icon={d.type === "Tablet" ? "tablet" : "laptop"} /><span className="min-w-0 flex-1">{dn(d)}<br /><small className={mut}>{d.serial}</small></span>
                <Badge tone={statusTone[d.status]}>{cap(d.status)}</Badge>
              </li>
            ))}</ul>
          ) : <Empty>No devices yet.</Empty>}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button className={btn} onClick={() => setModal({ type: "device", owner: s.id })}><Icon name="plus" />Add device</button>
            <button className={btn2} onClick={() => setModal(null)}>Close</button>
          </div>
        </>
      );
    }
    if (modal.type === "device") {
      return (
        <>
          <h2 className="pr-10 text-xl font-extrabold">Add a device</h2>
          <p className={`mb-4 mt-1 ${mut}`}>Link a laptop or tablet to a student.</p>
          <form onSubmit={saveDevice} className="grid gap-4 sm:grid-cols-2">
            <label className={`${label} sm:col-span-2`}>Owner
              <select name="owner" required defaultValue={modal.owner} className={inp}>{db.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.student_id})</option>)}</select>
            </label>
            <label className={label}>Type<select name="type" className={inp}><option>Laptop</option><option>Tablet</option><option>Other</option></select></label>
            <label className={label}>Color<input name="color" className={inp} /></label>
            <label className={label}>Brand<input name="brand" required placeholder="Lenovo" className={inp} /></label>
            <label className={label}>Model<input name="model" required placeholder="ThinkPad E14" className={inp} /></label>
            <label className={`${label} sm:col-span-2`}>Serial number<input name="serial" required autoComplete="off" className={inp} /></label>
            <div className="flex gap-2.5 sm:col-span-2"><button className={btn}>Save device</button><button type="button" className={btn2} onClick={() => setModal(null)}>Cancel</button></div>
          </form>
        </>
      );
    }
    const { student: s, password } = modal;
    return (
      <>
        <h2 className="pr-10 text-xl font-extrabold">{s.name} is registered</h2>
        <p className={`mb-4 mt-1 ${mut}`}>Send these sign-in details to the student. The password is shown only once.</p>
        <dl className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
          <dt className={mut}>Username</dt><dd className="select-all font-mono text-lg font-semibold">{s.username}</dd>
          <dt className={mut}>Password</dt><dd className="select-all font-mono text-lg font-semibold">{password}</dd>
        </dl>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button className={btn} onClick={() => copyCreds(s, password)}>Copy details</button>
          <button className={btn2} onClick={() => setModal({ type: "device", owner: s.id })}>Add a device</button>
          <button className={btn2} onClick={() => setModal(null)}>Done</button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-[15px] leading-relaxed text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100 md:grid md:grid-cols-[248px_1fr]">
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex justify-around bg-slate-900 px-1 pt-1.5 pb-[max(env(safe-area-inset-bottom),6px)] text-slate-300 dark:bg-slate-950 md:sticky md:top-0 md:h-screen md:flex-col md:justify-start md:gap-1 md:self-start md:p-3.5 md:pt-6">
        <div className="mb-5 hidden items-center gap-3 px-2 md:flex">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-teal-500 text-teal-950"><Icon name="laptop" className="h-5 w-5" /></span>
          <span><b className="block leading-tight text-white">PC Tracker</b><small className="text-slate-400">ASTU admin</small></span>
        </div>
        {NAV.map((n) => (
          <button key={n.v} onClick={() => go(n.v)} aria-current={view === n.v ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium hover:bg-white/5 hover:text-white md:flex-none md:flex-row md:gap-3 md:rounded-[10px] md:px-3 md:py-2.5 md:text-[15px] ${view === n.v ? "bg-white/10 font-semibold text-white [&_svg]:text-teal-300" : ""}`}>
            <Icon name={n.icon} />
            <span className="md:hidden">{n.short}</span><span className="hidden md:inline">{n.label}</span>
          </button>
        ))}
      </nav>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-slate-100/80 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-teal-600 text-white dark:bg-teal-400 dark:text-teal-950 md:hidden"><Icon name="laptop" /></span>
              <div className="min-w-0 leading-tight">
                <p className={`text-[13px] ${mut}`}>Welcome back</p>
                <p className="truncate font-bold">{isLoaded ? firstName : "…"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-1 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:pl-4">
              <div className="hidden max-w-[220px] text-right leading-tight sm:block">
                <p className="truncate text-sm font-semibold">{isLoaded ? fullName : "Loading…"}</p>
                {email && <p className={`truncate text-xs ${mut}`}>{email}</p>}
              </div>
              {isLoaded ? (
                <UserButton appearance={{ elements: { avatarBox: "h-9 w-9 ring-2 ring-teal-500/40" } }} />
              ) : (
                <span className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-9 md:pb-12 md:pt-8">{views[view]()}</main>
      </div>

      {modal && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
          <div role="dialog" aria-modal="true" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <button onClick={() => setModal(null)} aria-label="Close" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"><Icon name="x" /></button>
            {modalBody()}
          </div>
        </div>
      )}
      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-40 max-w-[90%] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl dark:bg-slate-100 dark:text-slate-900 md:bottom-6">{toast}</div>}
    </div>
  );
}