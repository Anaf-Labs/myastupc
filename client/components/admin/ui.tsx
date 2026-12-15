import type { ReactNode } from "react";
import type { DeviceStatus } from "@/lib/admin/types";

/* Colour tones (kept here so Tailwind can see the full class names) */
export const tones = {
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  green: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  gray: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};
export type Tone = keyof typeof tones;
export const statusTone: Record<DeviceStatus, string> = { ACTIVE: tones.green, LOST: tones.red, BLOCKED: tones.amber };

const avatarTones = [
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300", "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300", "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300", "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
];

/* Icons */
export type IconName = "dash" | "users" | "add" | "laptop" | "tablet" | "log" | "dept" | "search" | "pin" | "warn" | "x" | "plus" | "in" | "out" | "scan" | "clock" | "shield";
const paths: Record<IconName, ReactNode> = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M21 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  add: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  laptop: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M2 20h20" /></>,
  tablet: <><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></>,
  log: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  dept: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
  pin: <><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  warn: <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  plus: <path d="M12 5v14M5 12h14" />,
  in: <path d="M17 7 7 17M16 17H7V8" />,
  out: <path d="M7 17 17 7M8 7h9v9" />,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
};
export function Icon({ name, className = "h-[18px] w-[18px]" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

/* Small building blocks */
export function Avatar({ name, large }: { name: string; large?: boolean }) {
  const h = Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-bold ${large ? "h-14 w-14 text-lg" : "h-9 w-9 text-[13px]"} ${avatarTones[h % avatarTones.length]}`}>
      {initials}
    </span>
  );
}
export function Tile({ icon, tone = "gray" }: { icon: IconName; tone?: Tone }) {
  return <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ${tones[tone]}`}><Icon name={icon} /></span>;
}
export function Badge({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />{children}
    </span>
  );
}
export const Empty = ({ children }: { children: ReactNode }) => <p className="muted px-1 py-5 text-center">{children}</p>;
export const CountPill = ({ n }: { n: number }) => (
  <span className="inline-block min-w-7 rounded-full bg-slate-100 px-2.5 py-0.5 text-center text-[13px] font-bold dark:bg-slate-800">{n}</span>
);
export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative min-w-[240px] flex-1">
      <Icon name="search" className="muted pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="input pl-10" />
    </label>
  );
}