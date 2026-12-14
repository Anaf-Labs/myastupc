/** A date that is easy to read in a table: the day in bold, the time under it in grey. */
export default function DateCell({ value }: { value?: string | number | null }) {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) return <span className="muted">—</span>;
  return (
    <time dateTime={d.toISOString()} className="block leading-tight">
      <span className="block font-semibold text-slate-900 dark:text-slate-100">
        {d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
      </span>
      <span className="muted text-[13px] tabular-nums">
        {d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
      </span>
    </time>
  );
}