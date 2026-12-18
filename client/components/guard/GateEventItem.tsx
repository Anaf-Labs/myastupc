
import Link from "next/link";
import DeviceName from "@/components/admin/DeviceName";
import { Tile } from "@/components/admin/ui";
import { formatName } from "@/lib/helper";
import { AllDeviceType } from "@/lib/types";

interface EventsType {
  event: "DEVICE_ENTER" | "DEVICE_EXIT";
  created_at: string;
};

interface EventsResponseType extends AllDeviceType {
  event: EventsType;
};

/** One row in the gate activity list. */
export default function GateEventItem({ data }: { data: EventsResponseType }) {
  const entered = data.event.event === "DEVICE_ENTER";
  const d = new Date(data.event.created_at);

  return (
    <li className="flex items-center gap-3 rounded-xl px-3 py-3 even:bg-slate-50 hover:bg-teal-50 dark:even:bg-slate-800/30 dark:hover:bg-teal-500/10">
      <Tile icon={entered ? "in" : "out"} tone={entered ? "green" : "gray"} />

      <span className="min-w-0 flex-1">
        <Link
          href={`#`}
          className="link-btn"
        >
          <DeviceName name={data.device.name||data.device.model} />
        </Link>{" "}
        {entered ? "entered" : "left"} campus

        <br />
        <small className="muted">
          {formatName(data.user.name)} · {data.student.student_id}
        </small>

        <br />
      </span>

      <div className="shrink-0 flex flex-col items-end gap-1">
      <time
        dateTime={d.toISOString()}
        className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-bold tabular-nums text-slate-800 dark:bg-slate-800 dark:text-slate-100"
      >
        {d.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </time>

      <span className="text-xs text-slate-500 dark:text-slate-400">
        {d.toLocaleDateString(undefined, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </span>
    </div>
    </li>
  );
}
