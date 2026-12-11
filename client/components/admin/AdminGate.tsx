"use client";

import type { ReactNode } from "react";
import { useAdmin } from "@/lib/admin/store";
import { ModalHost } from "./Modals";

/**
 * The page is ALWAYS rendered (Next.js needs to see it during prerendering).
 * Until the saved data has loaded it is hidden and a skeleton is shown instead.
 */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { ready, toast } = useAdmin();
  return (
    <>
      {!ready && (
        <div aria-busy="true" className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />)}
          </div>
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      )}
      <div hidden={!ready}>{children}</div>
      <ModalHost />
      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-40 max-w-[90%] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl dark:bg-slate-100 dark:text-slate-900 md:bottom-6">
          {toast}
        </div>
      )}
    </>
  );
}