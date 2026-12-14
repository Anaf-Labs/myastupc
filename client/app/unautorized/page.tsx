
"use client";

import { useClerk } from "@clerk/nextjs";
import Link from "next/link";

export default function UnauthorizedPage() {
  const { signOut, redirectToSignIn } = useClerk();

  const signinAnother = async () => {
    await signOut();
    await redirectToSignIn()
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          You don't have permission to access this page.
          Your account may not have the required role or
          access privileges.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <Link
            href="/"
            className="rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            Return to Home
          </Link>

          <button
                onClick={signinAnother}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                Sign in with another account
            </button>
        </div>

        <p className="mt-8 text-xs text-slate-400">
          MyASTUPC · Secure Campus Device Management
        </p>
      </div>
    </main>
  );
}
