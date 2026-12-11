"use client";

import type { LogEntry, Student } from "@/lib/admin/types";
import { useAdmin } from "@/lib/admin/store";
import { dn, ftime } from "@/lib/admin/utils";
import { Tile } from "./ui";

/** A student's name as a button that opens their details dialog. */
export function StudentLink({ student }: { student: Student }) {
  const { openModal } = useAdmin();
  return <button onClick={() => openModal({ type: "student", id: student.id })} className="link-btn">{student.name}</button>;
}

/** One row in a gate-activity list. */
export function LogItem({ entry }: { entry: LogEntry }) {
  const { dev, stu } = useAdmin();
  const d = dev(entry.device), isIn = entry.type === "IN";
  return (
    <li className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
      <Tile icon={isIn ? "in" : "out"} tone={isIn ? "green" : "gray"} />
      <span className="min-w-0 flex-1">
        <b>{d ? dn(d) : "Removed device"}</b> {isIn ? "entered" : "left"} campus
        <br /><small className="muted">{d && stu(d.owner)?.name}</small>
      </span>
      <time className="muted text-[13px]">{ftime(entry.at)}</time>
    </li>
  );
}
