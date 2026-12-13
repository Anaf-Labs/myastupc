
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