"use client";

import type { LogEntry } from "@/lib/types";
import { ftime } from "@/lib/admin/utils";
import { Tile } from "./ui";

/** One row in a gate-activity list. */
export function LogItem({ entry, name }: { entry: LogEntry, name: string }) {
  const isIn = entry.type === "IN";
  return (
    <li className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
      <Tile icon={isIn ? "in" : "out"} tone={isIn ? "green" : "gray"} />
      <span className="min-w-0 flex-1">
        <b>{entry.device || "Removed device"}</b> {isIn ? "entered" : "left"} campus
        <br /><small className="muted">{name}</small>
      </span>
      <time className="muted text-[13px]">{ftime(entry.at)}</time>
    </li>
  );
}
