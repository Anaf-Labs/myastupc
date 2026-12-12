"use client";

import { useState } from "react";
import { Icon } from "@/components/admin/ui";

/**
 * A friendly error box for a page or section that failed to load.
 * It never clears the error itself: the page owns the error state, clears it when a load succeeds,
 * and sets it again when a load fails.
 */
export default function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void | Promise<void> }) {
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      await onRetry?.();
    } finally {
      setBusy(false); // if the retry worked, the page removes this box, so there is nothing left to update
    }
  };

  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
      <Icon name="warn" className="mt-0.5 h-5 w-5" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Something went wrong</p>
        <p className="text-sm opacity-90">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={retry}
          disabled={busy}
          className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-red-100 disabled:opacity-60 dark:border-red-800 dark:bg-transparent dark:hover:bg-red-900/40"
        >
          {busy ? "Trying…" : "Try again"}
        </button>
      )}
    </div>
  );
}