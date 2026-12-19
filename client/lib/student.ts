// lib/student.ts — everything the student pages need from the server.
//
// THE CONTRACT (build these endpoints later; until then USE_MOCK returns made-up data in the same shapes).
// Every endpoint works ONLY on the signed-in student's own data. All answers use your usual envelope: { success, message, data }.
//
//   GET   /api/v1/student/me                       → MyProfile
//   PATCH /api/v1/student/me        body { phone } → MyProfile        (name, ID and department stay admin-only)
//   GET   /api/v1/student/devices                  → { devices: MyDevice[] }
//   PATCH /api/v1/student/device/<serial>
//         body { name?: string, lost?: boolean }   → MyDevice         (404 if the device isn't theirs)
//   GET   /api/v1/student/device/<serial>/history  → { history: HistoryEvent[] }   (gate events of that device)
//   GET   /api/v1/student/activity                 → { events: GateEventType[] }   (latest ~10 events of all their devices)
//
// When a student sets lost = true, the guards' page must show the big "device is lost" warning (it already does).

import { api, ApiError } from "@/lib/api";
import type { GateEventType } from "@/lib/gateLogs";

export const USE_MOCK = false; // set to false once the endpoints exist
export const SERIAL_PARAM = "serial-number";

export interface MyProfile {
  user: { name: string; email: string; phone: string; gender: string; img: string | null };
  student: { student_id: string; student_code: string | null; section: string; department: string; created_at: string };
}
export interface LastEvent { type: string; created_at: string } // "IN" or "OUT"
export interface MyDevice {
  name: string | null;
  model: string;
  serial_number: string;
  roll_no: number;
  lost: boolean;
  created_at: string;
  last_event: LastEvent | null;
}
export interface HistoryEvent { type: string; created_at: string }

export const myDeviceHref = (serial: string) => `/student/devices?${SERIAL_PARAM}=${encodeURIComponent(serial)}`;

/* ------------------------------ the real calls ------------------------------ */

export async function getMe(token: string | null): Promise<MyProfile> {
  if (USE_MOCK) return mock.me();
  return (await api<MyProfile>("/api/v1/student/me", { token })).data;
}
export async function updateMe(patch: { phone: string }, token: string | null): Promise<MyProfile> {
  if (USE_MOCK) return mock.updateMe(patch);
  return (await api<MyProfile>("/api/v1/student/me", { method: "PATCH", token, body: patch })).data;
}
export async function getMyDevices(token: string | null): Promise<MyDevice[]> {
  if (USE_MOCK) return mock.devices();
  return (await api<{ devices: MyDevice[] }>("/api/v1/student/devices", { token })).data.devices;
}
export async function updateMyDevice(serial: string, patch: { name?: string; lost?: boolean }, token: string | null): Promise<MyDevice> {
  if (USE_MOCK) return mock.updateDevice(serial, patch);
  return (await api<MyDevice>(`/api/v1/student/device/${encodeURIComponent(serial)}`, { method: "PATCH", token, body: patch })).data;
}
export async function getMyHistory(serial: string, token: string | null): Promise<HistoryEvent[]> {
  if (USE_MOCK) return mock.history(serial);
  return (await api<{ history: HistoryEvent[] }>(`/api/v1/student/device/${encodeURIComponent(serial)}/history`, { token })).data.history ?? [];
}
export async function getMyActivity(token: string | null): Promise<GateEventType[]> {
  if (USE_MOCK) return mock.activity();
  return (await api<{ events: GateEventType[] }>("/api/v1/student/activity", { token })).data.events ?? [];
}

/* ---------------- fake data, same shapes as above (lives only in memory) ---------------- */

interface MockState { me: MyProfile; devices: MyDevice[]; history: Record<string, HistoryEvent[]> }
let state: MockState | null = null;
const wait = () => new Promise((r) => setTimeout(r, 500));
const newestFirst = <T extends { created_at: string }>(list: T[]) => [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));

function mockState(): MockState { // created on first use, so the clock is never read while a page renders on the server
  if (state) return state;
  const now = Date.now(), H = 36e5, D = 24 * H;
  const ev = (type: string, ago: number): HistoryEvent => ({ type, created_at: new Date(now - ago).toISOString() });
  const history: Record<string, HistoryEvent[]> = {
    PF3K81A2: [ev("IN", 3 * H), ev("OUT", 1 * D + 2 * H), ev("IN", 1 * D + 9 * H), ev("OUT", 2 * D + 2 * H), ev("IN", 2 * D + 9 * H)],
    "5CD2214XQ": [ev("OUT", 5 * H), ev("IN", 11 * H), ev("OUT", 1 * D + 3 * H), ev("IN", 1 * D + 10 * H)],
    "7HT29B3": [ev("OUT", 4 * D), ev("IN", 4 * D + 7 * H)],
  };
  const last = (s: string) => (newestFirst(history[s])[0] ?? null);
  state = {
    me: {
      user: { name: "Abel Tesfaye", email: "abel@example.com", phone: "0911001021", gender: "MALE", img: null },
      student: { student_id: "UGR/10231/16", student_code: "C-1021", section: "12", department: "PRE-ENGINEERING", created_at: new Date(now - 30 * D).toISOString() },
    },
    devices: [
      { name: "ThinkPad E14", model: "LENOVO", serial_number: "PF3K81A2", roll_no: 1048, lost: false, created_at: new Date(now - 20 * D).toISOString(), last_event: last("PF3K81A2") },
      { name: null, model: "HP", serial_number: "5CD2214XQ", roll_no: 1049, lost: false, created_at: new Date(now - 15 * D).toISOString(), last_event: last("5CD2214XQ") },
      { name: "Old Dell", model: "DELL", serial_number: "7HT29B3", roll_no: 1050, lost: true, created_at: new Date(now - 60 * D).toISOString(), last_event: last("7HT29B3") },
    ],
    history,
  };
  return state;
}
const findDevice = (serial: string) => {
  const d = mockState().devices.find((x) => x.serial_number.toLowerCase() === serial.toLowerCase());
  if (!d) throw new ApiError("This device isn’t registered to you.", 404);
  return d;
};

const mock = {
  async me() { await wait(); return structuredClone(mockState().me); },
  async updateMe(patch: { phone: string }) {
    await wait();
    mockState().me.user.phone = patch.phone;
    return structuredClone(mockState().me);
  },
  async devices() { await wait(); return structuredClone(mockState().devices); },
  async updateDevice(serial: string, patch: { name?: string; lost?: boolean }) {
    await wait();
    const d = findDevice(serial);
    if (patch.name !== undefined) d.name = patch.name.trim() || null;
    if (patch.lost !== undefined) d.lost = patch.lost;
    return structuredClone(d);
  },
  async history(serial: string) { await wait(); return newestFirst(mockState().history[findDevice(serial).serial_number] ?? []); },
  async activity(): Promise<GateEventType[]> {
    await wait();
    const s = mockState();
    return newestFirst(
      s.devices.flatMap((d) =>
        (s.history[d.serial_number] ?? []).map((e): GateEventType => ({
          id: `${e.created_at}-${d.serial_number}`, type: e.type, created_at: e.created_at, created_by: null,
          device: { name: d.name, model: d.model, serial_number: d.serial_number },
          student: { name: s.me.user.name, student_id: s.me.student.student_id },
        })),
      ),
    ).slice(0, 10);
  },
};