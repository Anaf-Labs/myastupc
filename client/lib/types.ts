
export interface DevicesType {
  model: string;
  name: string;
  serial_number: string;
  img_1: string | null;
  img_2: string | null;
  img_3: string | null;
  lost: boolean;
  roll_no: string;
  created_at: string;
  updated_at: string | null;
};

export interface StudentsType {
  student_id: string;
  student_code: string | null;
  department: string;
  created_at: string;
  updated_at: string | null;
  section: string;
  role: string;
  name: string;
  email: string;
  gender: string;
  phone: string;
  img: string | null;
  username: string;
  created_by: string;
  devices: DevicesType[];
};

export interface DepartmentsType {
  key: string;
  description: string | null;
  created_at: string;
  updated_at: string | null;
};

export interface DeviceUserType {
  role: string;
  name: string;
  email: string;
  gender: string;
  phone: string;
  img: string | null;
  created_at: string;
  updated_at: string | null;
};

export interface DeviceStudentType {
  student_id: string;
  student_code: string | null;
  section: string;
  department: string;
  created_at: string;
  updated_at: string | null;
};

export interface DeviceDeviceType {
  model: string;
  name: string;
  serial_number: string;
  img_1: string | null;
  img_2: string | null;
  img_3: string | null;
  lost: boolean;
  roll_no: number;
  created_at: string;
  updated_at: string | null;
  created_by: string;
};

export interface AllDeviceType {
  user: DeviceUserType;
  student: DeviceStudentType;
  device: DeviceDeviceType;
};

export interface MyProfile {
  user: { name: string; email: string; phone: string; gender: string; img: string | null };
  student: { student_id: string; student_code: string | null; section: string; department: string; created_at: string };
}

export const SERIAL_PARAM = "serial-number";

export interface PublicDeviceInfo {
  student: { name: string; student_id: string; department: string; img: string | null };
  device: { name: string | null; model: string; serial_number: string; roll_no: number; lost: boolean };
}

export type DeviceStatus = "ACTIVE" | "LOST" | "BLOCKED";
export interface LogEntry { id: string; device: string; type: "IN" | "OUT"; at: number }