"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { LogItem } from "@/components/admin/parts";
import { Empty, Icon, tones, type IconName, type Tone } from "@/components/admin/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@clerk/nextjs";
import { AllDeviceType, DepartmentsType, DeviceDeviceType, DeviceStudentType, DeviceUserType, StudentsType } from "@/lib/types";

interface GetStudentsType {
  count: number;
  students: StudentsType[];
  departments: DepartmentsType[];
};

interface GetDevicesType {
  count: number;
  devices: AllDeviceType[];
};

interface TypeForEventExtra {
  user: DeviceUserType;
  student: DeviceStudentType;
  device: DeviceDeviceType;
  event: {
    id: string;
    event: string;
    created_by: string;
    created_at: string;
  };
};

interface GetEventHistoryType {
  year: string;
  month: string;
  count: number;
  events: TypeForEventExtra[];
};

export default function DashboardPage() {
  const { getToken } = useAuth();
  // Set after mount: reading the clock while rendering breaks static prerendering.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }));
  }, []);

  const [studentNumber, setStudentNumber] = useState(0);
  const [studentError, setStudentError] = useState("");
  const [studentLoading, setStudentLoading] = useState(false);

  const [deviceNumber, setDeviceNumber] = useState(0);
  const [deviceError, setDeviceError] =  useState("");
  const [deviceLoading, setDeviceLoading] = useState(false);

  const [events, setEvents] = useState<TypeForEventExtra[]>([]);
  const [eventError, setEventError] = useState("");
  const [eventLoading, setEventLoading] = useState(false);

  const stats: [string, number|string, IconName, Tone][] = [
    ["Students", studentLoading ? "Loading..." : studentError ? "!" : studentNumber , "users", "blue"],
    ["Devices", deviceLoading ? "Loading..." : deviceError ? "!" : deviceNumber, "laptop", "teal"],
    ["On campus now", "soon", "pin", "green"],
    ["Lost or blocked", "soon", "warn", "red"],
  ];

  const getStudents = async () => {
    if (studentLoading) return;
    setStudentLoading(true);
    setStudentError("");

    try {
      const req = await api<GetStudentsType>("/api/v1/admin/student", { token: await getToken() });
      setStudentNumber(req.data.count);
    } catch (error) {
      setStudentError(errorMessage(error));
    } finally {
      setStudentLoading(false);
    };
  };

  const getDevices = async () => {
    if (deviceLoading) return;
    setDeviceLoading(true);
    setDeviceError("");

    try {
      const req = await api<GetDevicesType>("/api/v1/admin/device", { token: await getToken(), })
      setDeviceNumber(req.data.count);
    } catch (error) {
      setDeviceError(errorMessage(error));
    } finally {
      setDeviceLoading(false);
    };
  };

  const getEvents = async () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    try {
      const req = await api<GetEventHistoryType>(`/api/v1/admin/event/${year}/${month}?limit=7`, { token: await getToken() });
      setEvents(req.data.events);
    } catch(error) {
      setEventError(errorMessage(error));
    } finally {
      setEventLoading(false);
    };
  };

  useEffect(() => {
    getStudents();
    getDevices();
    getEvents();
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" sub={today ? `${today}. Here’s how things stand.` : "Here’s how things stand."} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map(([label, n, icon, tone]) => (
          <div key={label} className="card flex items-center gap-3 p-4 md:gap-3.5 md:p-[18px]">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl md:h-[46px] md:w-[46px] md:rounded-[13px] ${tones[tone]}`}><Icon name={icon} className="h-[22px] w-[22px]" /></span>
            <div>
              <b className="block text-2xl font-extrabold leading-tight tracking-tight md:text-[28px]">{n}</b>
              <span className="muted text-[13.5px]">{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 md:p-[22px]">
          <h2 className="mb-2 text-[16.5px] font-bold">Recent gate activity</h2>
          {
          eventLoading ?
            <h1>Loading...</h1>
          :
            eventError ?
              <h1>{eventError}</h1>
          :
            events.length ? 
              <ul>
                {/* @ts-ignore */}
                {events.map((e) => <LogItem key={e.event.id} entry={{id:e.event.id, type:e.event.event==="DEVICE_ENTER"?"IN":"OUT", device:e.device.name||e.device.model, at:e.event.created_at }} name={e.user.name} />)}
              </ul> 
            : 
              <Empty>No gate activity yet. Log the first entry on the Gate activity page.</Empty>}
        </section>
        {/* <section className="card p-5 md:p-[22px]">
          <h2 className="mb-2 text-[16.5px] font-bold">Students without a device</h2>
          {noDevice.length ? (
            <ul>
              {noDevice.map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
                  <Avatar name={s.name} />
                  <span><StudentLink student={s} /><br /><small className="muted">{s.student_id}</small></span>
                </li>
              ))}
            </ul>
          ) : <Empty>Every student has at least one device.</Empty>}
        </section> */}
      </div>
    </>
  );
}