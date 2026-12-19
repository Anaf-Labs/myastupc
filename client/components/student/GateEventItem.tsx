
import Link from "next/link";
import DeviceName from "@/components/admin/DeviceName";
import { Tile } from "@/components/admin/ui";
import type { GateEventType } from "@/lib/gateLogs";
import { formatName } from "@/lib/helper";
import { DeviceDeviceType, DeviceStudentType, DeviceUserType } from "@/lib/types";

interface  TypeForEventExtra {
  user: DeviceUserType;
  student: DeviceStudentType;
  device: DeviceDeviceType;
  event: {
    id: string;
    event: "DEVICE_ENTER" | "DEVICE_EXIT";
    created_by: string;
    created_at: string;
  };
};

/** One row in the gate activity list. */
export default function GateEventItem({ data }: { data: TypeForEventExtra }) {
  const entered = data.event.event === "DEVICE_ENTER";
  const { device, student, user } = data;
  const d = new Date(data.event.created_at);

  return (
    <li className="flex items-center gap-3 rounded-xl px-3 py-3 even:bg-slate-50 hover:bg-teal-50 dark:even:bg-slate-800/30 dark:hover:bg-teal-500/10">
      <Tile icon={entered ? "in" : "out"} tone={entered ? "green" : "gray"} />

      <span className="min-w-0 flex-1">
        <Link
          href={`/admin/devices?serial-number=${encodeURIComponent(device.serial_number)}`}
          className="link-btn"
        >
          <DeviceName name={device.name} />
        </Link>{" "}
        {entered ? "entered" : "left"} campus

        <br />
        <small className="muted">
          {formatName(user.name)} · {student.student_id}
        </small>

        <br />
        <small className="muted">
          Recorded by: <span className="font-medium">{formatName(data.event.created_by||"")}</span>
        </small>
      </span>

      <time
        dateTime={d.toISOString()}
        className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-bold tabular-nums text-slate-800 dark:bg-slate-800 dark:text-slate-100"
      >
        {d.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </time>
    </li>
  );
}
