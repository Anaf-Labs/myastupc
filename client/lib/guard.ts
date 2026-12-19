// lib/guard.ts — everything the guard pages need from the server, plus the public "whose device is this?" page.
//
// THE CONTRACT (build these endpoints later; until then USE_MOCK returns made-up data in the same shape).
// All answers use your usual envelope: { success, message, data }.
//
//   GET  /api/v1/guard/device/<serial number>            (guard only)
//        → GuardDeviceInfo   (404 with a message when no device has that serial number)
//   POST /api/v1/guard/gate-logs                          (guard only)
//        body { serial_number: string, type: "IN" | "OUT" }   → GateEventType (the event that was created)
//   GET  /api/v1/guard/summary                            (guard only)
//        → GuardSummary      (today's totals and the latest events registered by THIS guard)
//   GET  /api/v1/guard/gate-logs?date=YYYY-MM-DD          (guard only)
//        → GuardDay          (events registered by THIS guard on that day, newest first)
//   GET  /api/v1/public/device/<serial number>            (NO sign-in. Return only what a stranger may see.)
//        → PublicDeviceInfo  (404 when not found)

import { api, ApiError } from "@/lib/api";
import type { GateEventType } from "@/lib/gateLogs";

export const USE_MOCK = false; // set to false once the endpoints exist
export const SERIAL_PARAM = "serial-number";

export interface GuardStudent {
  name: string;
  student_id: string;
  department: string;
  section: string;
  phone: string | null;
  img: string | null;
}
export interface GuardDevice {
  name: string | null;
  model: string;
  serial_number: string;
  roll_no: number;
  lost: boolean;
}
export interface LastEvent { type: string; created_at: string } // "IN" or "OUT"
export interface GuardDeviceInfo { student: GuardStudent; device: GuardDevice; last_event: LastEvent | null }

export interface PublicDeviceInfo {
  student: { name: string; student_id: string; department: string; img: string | null };
  device: { name: string | null; model: string; serial_number: string; roll_no: number; lost: boolean };
}
export interface GuardSummary { entering: number; leaving: number; recent: GateEventType[] }
export interface GuardDay { count: number; entering: number; leaving: number; events: GateEventType[] }

/** Reads the serial number from what the camera found: the sticker's web address, or a plain serial number. */
export function parseSerial(text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  try {
    const found = new URL(t).searchParams.get(SERIAL_PARAM)?.trim();
    return found || null;
  } catch {
    /* not a web address */
  }
  return /^[\w./-]{3,64}$/.test(t) ? t : null;
}

export const deviceHref = (serial: string) => `/guard/device?${SERIAL_PARAM}=${encodeURIComponent(serial)}`;

/* ------------------------------ the real calls ------------------------------ */

export async function getDeviceBySerial(serial: string, token: string | null): Promise<GuardDeviceInfo> {
  if (USE_MOCK) return mock.device(serial);
  return (await api<GuardDeviceInfo>(`/api/v1/guard/device/${encodeURIComponent(serial)}`, { token })).data;
}

export async function registerEvent(serial: string, type: "IN" | "OUT", token: string | null): Promise<GateEventType> {
  if (USE_MOCK) return mock.register(serial, type);
  return (await api<GateEventType>("/api/v1/guard/gate-logs", { method: "POST", token, body: { serial_number: serial, type } })).data;
}

export async function getSummary(token: string | null): Promise<GuardSummary> {
  if (USE_MOCK) return mock.summary();
  return (await api<GuardSummary>("/api/v1/guard/summary", { token })).data;
}

export async function getDay(date: string, token: string | null): Promise<GuardDay> {
  if (USE_MOCK) return mock.day(date);
  return (await api<GuardDay>("/api/v1/guard/gate-logs", { token, query: { date } })).data;
}

export async function getPublicDevice(serial: string): Promise<PublicDeviceInfo> {
  if (USE_MOCK) return mock.publicInfo(serial);
  return (await api<PublicDeviceInfo>(`/api/v1/public/device/${encodeURIComponent(serial)}`)).data;
}

/* ---------------- fake data, same shapes as above (lives only in memory) ---------------- */

type MockDevice = Omit<GuardDeviceInfo, "last_event">;
const DEVICES: MockDevice[] = [
  { student: { name: "Abel Tesfaye", student_id: "UGR/10231/16", department: "PRE-ENGINEERING", section: "12", phone: "0911001021", img: null },
    device: { name: "ThinkPad E14", model: "LENOVO", serial_number: "PF3K81A2", roll_no: 1048, lost: false } },
  { student: { name: "Hana Girma", student_id: "UGR/10244/16", department: "PRE-ENGINEERING", section: "12", phone: "0911001022", img: null },
    device: { name: null, model: "HP", serial_number: "5CD2214XQ", roll_no: 1049, lost: false } },
  { student: { name: "Dawit Alemu", student_id: "UGR/08812/15", department: "SOFTWARE ENGINEERING", section: "3", phone: null, img: null },
    device: { name: "Dell Latitude", model: "DELL", serial_number: "7HT29B3", roll_no: 1050, lost: true } },
];

let events: GateEventType[] | null = null;
const wait = () => new Promise((r) => setTimeout(r, 500));
const findDevice = (serial: string) => DEVICES.find((d) => d.device.serial_number.toLowerCase() === serial.trim().toLowerCase());
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function toEvent(d: MockDevice, type: string, at: number): GateEventType {
  return {
    id: `${at}-${d.device.serial_number}`, type, created_at: new Date(at).toISOString(),
    device: { name: d.device.name, model: d.device.model, serial_number: d.device.serial_number },
    student: { name: d.student.name, student_id: d.student.student_id },
    created_by: "guard",
    
  };
}
function log(): GateEventType[] {
  if (!events) { // created on first use, so the clock is never read while the page renders on the server
    const now = Date.now();
    events = [toEvent(DEVICES[0], "IN", now - 3 * 36e5), toEvent(DEVICES[1], "IN", now - 2 * 36e5)];
  }
  return events;
}
const newestFirst = (list: GateEventType[]) => [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
const countOf = (list: GateEventType[]) => {
  const entering = list.filter((e) => e.type === "IN").length;
  return { count: list.length, entering, leaving: list.length - entering };
};

const mock = {
  async device(serial: string): Promise<GuardDeviceInfo> {
    await wait();
    const d = findDevice(serial);
    if (!d) throw new ApiError("No device found with this serial number.", 404);
    const last = newestFirst(log().filter((e) => e.device.serial_number === d.device.serial_number))[0];
    return { ...d, last_event: last ? { type: last.type, created_at: last.created_at } : null };
  },
  async register(serial: string, type: "IN" | "OUT"): Promise<GateEventType> {
    await wait();
    const d = findDevice(serial);
    if (!d) throw new ApiError("No device found with this serial number.", 404);
    const e = toEvent(d, type, Date.now());
    log().push(e);
    return e;
  },
  async summary(): Promise<GuardSummary> {
    await wait();
    const today = log().filter((e) => dayKey(new Date(e.created_at)) === dayKey(new Date()));
    const { entering, leaving } = countOf(today);
    return { entering, leaving, recent: newestFirst(log()).slice(0, 8) };
  },
  async day(date: string): Promise<GuardDay> {
    await wait();
    const list = newestFirst(log().filter((e) => dayKey(new Date(e.created_at)) === date));
    return { ...countOf(list), events: list };
  },
  async publicInfo(serial: string): Promise<PublicDeviceInfo> {
    await wait();
    const d = findDevice(serial);
    if (!d) throw new ApiError("No device found with this serial number.", 404);
    const { name, student_id, department, img } = d.student;
    return { student: { name, student_id, department, img }, device: d.device };
  },
};