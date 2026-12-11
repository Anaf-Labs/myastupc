"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { Icon } from "./ui";

export default function Topbar() {
  const { user, isLoaded } = useUser();
  const fullName = user?.fullName ?? user?.username ?? "Administrator";
  const firstName = user?.firstName ?? user?.username ?? "there";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-slate-100/80 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-9">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-teal-600 text-white dark:bg-teal-400 dark:text-teal-950 md:hidden"><Icon name="laptop" /></span>
          <div className="min-w-0 leading-tight">
            <p className="muted text-[13px]">Welcome back</p>
            <p className="truncate font-bold">{isLoaded ? firstName : "…"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:pl-4">
          <div className="hidden max-w-[220px] text-right leading-tight sm:block">
            <p className="truncate text-sm font-semibold">{isLoaded ? fullName : "Loading…"}</p>
            {email && <p className="muted truncate text-xs">{email}</p>}
          </div>
          {isLoaded ? (
            <UserButton appearance={{ elements: { avatarBox: "h-9 w-9 ring-2 ring-teal-500/40" } }} />
          ) : (
            <span className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
          )}
        </div>
      </div>
    </header>
  );
}
