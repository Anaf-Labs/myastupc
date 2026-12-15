"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import { Icon } from "@/components/admin/ui";
import QrScanner from "@/components/guard/QrScanner";
import { deviceHref, parseSerial } from "@/lib/guard";

export default function ScanPage() {
  const router = useRouter();
  const [scanKey, setScanKey] = useState(0); // changing it restarts the scanner
  const [message, setMessage] = useState("");
  const [typed, setTyped] = useState("");
  const [typedError, setTypedError] = useState("");

  const handleScan = (text: string) => {
    const serial = parseSerial(text);
    if (serial) return router.push(deviceHref(serial));
    setMessage("That QR code isn’t an ASTU device sticker.");
    setTimeout(() => { setMessage(""); setScanKey((k) => k + 1); }, 2200); // show the message, then scan again
  };

  const lookUp = (e: FormEvent) => {
    e.preventDefault();
    const serial = parseSerial(typed);
    if (!serial) return setTypedError("Enter the serial number exactly as printed on the device.");
    router.push(deviceHref(serial));
  };

  return (
    <>
      <PageHeader title="Scan QR code" sub="Point the camera at the sticker under the keyboard. Hold steady until it reads." />

      <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 shadow-lg dark:border-slate-800">
        <QrScanner key={scanKey} onResult={handleScan} />

        {/* Viewfinder */}
        <div className="pointer-events-none absolute inset-[14%]" aria-hidden="true">
          <span className="absolute left-0 top-0 h-9 w-9 rounded-tl-2xl border-l-4 border-t-4 border-teal-300" />
          <span className="absolute right-0 top-0 h-9 w-9 rounded-tr-2xl border-r-4 border-t-4 border-teal-300" />
          <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-2xl border-b-4 border-l-4 border-teal-300" />
          <span className="absolute bottom-0 right-0 h-9 w-9 rounded-br-2xl border-b-4 border-r-4 border-teal-300" />
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[14%] h-0.5 animate-[sweep_2s_ease-in-out_infinite_alternate] rounded-full bg-teal-300 shadow-[0_0_12px_2px_rgba(94,234,212,0.7)] motion-reduce:hidden" />

        {message && <p role="alert" className="absolute inset-x-3 bottom-3 rounded-xl bg-red-600 px-3 py-2 text-center text-sm font-semibold text-white">{message}</p>}
      </div>

      <form onSubmit={lookUp} className="card mt-5 p-5 md:p-[22px]">
        <label className="field">
          Camera not working, or the sticker is damaged?
          <span className="muted text-[13px] font-normal">Type the serial number instead.</span>
          <input value={typed} onChange={(e) => { setTyped(e.target.value); setTypedError(""); }} placeholder="Serial number" autoComplete="off" autoCapitalize="characters" className="input font-mono" />
        </label>
        {typedError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{typedError}</p>}
        <button className="btn mt-3"><Icon name="search" />Look up</button>
      </form>
    </>
  );
}