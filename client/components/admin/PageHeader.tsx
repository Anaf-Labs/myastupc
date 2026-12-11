import type { ReactNode } from "react";

export default function PageHeader({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight md:text-[27px]">{title}</h1>
        <p className="muted mt-1">{sub}</p>
      </div>
      {action}
    </header>
  );
}
