import type { DB, Dept, Device, DeviceStatus, Gender, LogEntry, Student } from "./types";

export const KEY = "astu-pc-tracker-admin-v1";

export const toUsername = (id: string) => id.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
export const fdate = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
export const ftime = (t: number) => new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const cap = (s: string) => s[0] + s.slice(1).toLowerCase();
export const dn = (d: Device) => `${d.brand} ${d.model}`;

export const formData = (f: HTMLFormElement) =>
  Object.fromEntries(Array.from(new FormData(f), ([k, v]) => [k, String(v).trim()])) as Record<string, string>;

export function genPassword() {
  const c = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const a = new Uint32Array(10);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => c[n % c.length]).join("");
}

/** Sample data used until you connect your API. */
export function seed(): DB {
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
