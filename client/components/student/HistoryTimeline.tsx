import { Tile } from "@/components/admin/ui";

interface DeviceHistoryType {
  event: "DEVICE_ENTER" | "DEVICE_EXIT"; 
  created_at: string;
};

interface Props {
  events: DeviceHistoryType[];
  empty: string;
};

const dayLabel = (t: string) => new Date(t).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const timeLabel = (t: string) => new Date(t).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

/** Entered / left campus events, newest first, grouped by day. */
export default function HistoryTimeline({ events, empty = "Nothing yet." }: Props) {
  const days: { label: string; events: DeviceHistoryType[] }[] = [];
  for (const e of events) {
    const label = dayLabel(e.created_at);
    const last = days[days.length - 1];
    if (last && last.label === label) last.events.push(e);
    else days.push({ label, events: [e] });
  }
  if (!days.length) return <p className="muted px-1 py-5 text-center">{empty}</p>;
  return (
    <>
      {days.map((day) => (
        <section key={day.label} className="mb-3">
          <p className="muted mb-1 text-[13px] font-semibold">{day.label}</p>
          <ul>
            {day.events.map((e, i) => {
              const entered = e.event === "DEVICE_ENTER";
              return (
                <li key={`${e.created_at}-${i}`} className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0 dark:border-slate-800">
                  <Tile icon={entered ? "in" : "out"} tone={entered ? "green" : "gray"} />
                  <span className="min-w-0 flex-1 font-medium">{entered ? "Entered campus" : "Left campus"}</span>
                  <time className="muted text-[13px] tabular-nums">{timeLabel(e.created_at)}</time>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}