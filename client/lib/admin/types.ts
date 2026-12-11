export type Gender = "MALE" | "FEMALE";
export type DeviceStatus = "ACTIVE" | "LOST" | "BLOCKED";

export interface Dept { key: string; description: string }
export interface Student {
  id: string; name: string; student_id: string; student_code: string; department: string;
  gender: Gender; email: string; phone: string; username: string; created_at: number;
}
export interface Device {
  id: string; owner: string; type: string; brand: string; model: string;
  serial: string; color: string; status: DeviceStatus; created_at: number;
}
export interface LogEntry { id: string; device: string; type: "IN" | "OUT"; at: number }
export interface DB { depts: Dept[]; students: Student[]; devices: Device[]; log: LogEntry[] }
