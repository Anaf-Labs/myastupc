"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/admin/ui";

export interface SuccessDetail { label: string; value: ReactNode }
export interface SuccessSecret { label: string; value: string; mask?: boolean } // mask = hidden until "Show" is pressed
export interface SuccessAction { label: string; onClick?: () => void; href?: string; variant?: "primary" | "secondary"; icon?: IconName }

interface SuccessCardProps {
  title: string;
  message?: string;
  details?: SuccessDetail[];     // a neat label/value list (name, ID, serial number…)
  secrets?: SuccessSecret[];     // values to copy, such as a username and password
  secretsNote?: string;          // e.g. "Shown only once."
  actions?: SuccessAction[];     // buttons or links at the bottom
}

const small = "shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer";

/**
 * A "it worked" screen. Reusable for any registration:
 *   students: details + secrets (username, password)      devices: details only
 * Needs the pop / ring / draw keyframes from globals-success.css.
 */
export default function SuccessCard({ title, message, details, secrets, secretsNote, actions }: SuccessCardProps) {
  const [copied, setCopied] = useState("");
  const [shown, setShown] = useState<Record<string, boolean>>({});

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(""), 2200);
  };

  return (
    <section role="status" aria-live="polite" className="card mx-auto max-w-2xl p-6 text-center md:p-8">
      {/* Animated check mark */}
      <div className="relative mx-auto grid h-20 w-20 place-items-center">
        <span className="absolute inset-0 animate-[ring_0.9s_ease-out_forwards] rounded-full bg-green-500/30 motion-reduce:hidden" />
        <span className="relative grid h-20 w-20 animate-[pop_0.5s_cubic-bezier(0.34,1.56,0.64,1)_both] place-items-center rounded-full bg-green-100 text-green-600 motion-reduce:animate-none dark:bg-green-950 dark:text-green-400">
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-[draw_0.45s_ease-out_0.3s_forwards] [stroke-dasharray:24] [stroke-dashoffset:24] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]" />
          </svg>
        </span>
      </div>

      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{title}</h2>
      {message && <p className="muted mx-auto mt-1.5 max-w-md">{message}</p>}

      {details && details.length > 0 && (
        <dl className="mt-6 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2.5 rounded-xl border border-slate-100 p-4 text-left dark:border-slate-800">
          {details.map((d) => (
            <div key={d.label} className="contents">
              <dt className="muted">{d.label}</dt>
              <dd className="min-w-0 break-words font-medium">{d.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {secrets && secrets.length > 0 && (
        <div className="mt-5 rounded-xl bg-slate-100 p-4 text-left dark:bg-slate-800">
          <ul className="space-y-3">
            {secrets.map((s) => {
              const hidden = s.mask && !shown[s.label];
              return (
                <li key={s.label} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="muted text-[13px]">{s.label}</p>
                    <p className="select-all break-all font-mono text-lg font-semibold">{hidden ? "••••••••••" : s.value}</p>
                  </div>
                  {s.mask && (
                    <button type="button" className={small} onClick={() => setShown((p) => ({ ...p, [s.label]: !p[s.label] }))}>
                      {hidden ? "Show" : "Hide"}
                    </button>
                  )}
                  <button type="button" className={small} onClick={() => copy(s.label, s.value)}>
                    {copied === s.label ? "Copied" : "Copy"}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <p className="muted text-[13px]">{copied === "failed" ? "Copy was blocked. Select the text and copy it by hand." : secretsNote}</p>
            <button type="button" className={small} onClick={() => copy("all", secrets.map((s) => `${s.label}: ${s.value}`).join("\n"))}>
              {copied === "all" ? "Copied" : "Copy all"}
            </button>
          </div>
        </div>
      )}

      {actions && actions.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {actions.map((a) => {
            const cls = a.variant === "secondary" ? "btn-secondary" : "btn";
            const inner = <>{a.icon && <Icon name={a.icon} />}{a.label}</>;
            return a.href ? (
              <Link key={a.label} href={a.href} className={cls}>{inner}</Link>
            ) : (
              <button key={a.label} type="button" onClick={a.onClick} className={cls}>{inner}</button>
            );
          })}
        </div>
      )}
    </section>
  );
}