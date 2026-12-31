"use client";

import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { Icon } from "@/components/admin/ui";

export default function GuardHomePage() {

  return (
    <>
      <PageHeader title="Gate" sub="Scan a device’s QR sticker to see who owns it, then register it in or out." />

      <Link href="/guard/scan" className="mb-5 flex items-center gap-4 rounded-3xl bg-teal-600 p-5 text-white shadow-lg transition hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300 md:p-6">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 dark:bg-teal-950/15">
          <Icon name="scan" className="h-9 w-9" />
        </span>
        <span>
          <b className="block text-2xl font-extrabold leading-tight tracking-tight">Scan QR code</b>
          <span className="text-sm opacity-90">Open the camera and point it at the sticker</span>
        </span>
      </Link>
    </>
  );
}