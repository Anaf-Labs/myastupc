"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/admin/ui";

const BLUE = "#0c3b73";
const GREEN = "#0f7a43";
const STEPS = ["Scan", "Verify", "Record"] as const;
const DURATIONS = [2800, 3400, 2800]; // how long each step stays on screen (ms)

/** A made-up QR pattern (same every time, so server and browser agree). Decorative only, not a real code. */
const N = 25;
const CELLS = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const rects: { x: number; y: number }[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const inEye = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
      if (!inEye && rnd() > 0.5) rects.push({ x, y });
    }
  }
  return rects;
})();

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x} y={y} width="7" height="7" rx="2" fill={GREEN} />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="1.2" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.9" fill={BLUE} />
    </>
  );
}

function Sticker() {
  return (
    <div className="w-[150px] rounded-[18px] border-[3px] bg-white p-3 text-center shadow-xl" style={{ borderColor: BLUE }}>
      <svg viewBox={`0 0 ${N} ${N}`} className="block w-full" shapeRendering="crispEdges">
        {CELLS.map((c) => <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill={BLUE} />)}
        <Eye x={0} y={0} />
        <Eye x={N - 7} y={0} />
        <Eye x={0} y={N - 7} />
      </svg>
      <p className="mt-1.5 text-[10px] font-semibold leading-none text-slate-500">Roll no.</p>
      <p className="text-[28px] font-extrabold leading-tight tabular-nums" style={{ color: BLUE }}>1048</p>
    </div>
  );
}

export default function GateDemo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStep(1); return; } // no looping for these visitors
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), DURATIONS[step]);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      {/* Floating notes */}
      <div aria-hidden="true" className="absolute -left-6 top-24 z-10 hidden animate-[float_6s_ease-in-out_infinite] rounded-2xl border border-red-200 bg-white px-3.5 py-2.5 text-left shadow-xl motion-reduce:animate-none dark:border-red-900/60 dark:bg-slate-900 sm:block lg:-left-14">
        <p className="flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-300"><Icon name="warn" className="h-3.5 w-3.5" />Lost device alert</p>
        <p className="muted text-[11px]">Guards see a big warning</p>
      </div>
      <div aria-hidden="true" className="absolute -right-4 bottom-28 z-10 hidden animate-[float_7s_ease-in-out_-2s_infinite] rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left shadow-xl motion-reduce:animate-none dark:border-slate-700 dark:bg-slate-900 sm:block lg:-right-10">
        <p className="flex items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-400"><Icon name="in" className="h-3.5 w-3.5" />Entered campus</p>
        <p className="muted text-[11px]">Saved to the history</p>
      </div>

      {/* Phone */}
      <div role="img" aria-label="Illustration with sample data: a guard scans a QR sticker, sees who owns the laptop, and registers its entry." className="relative rounded-[2.6rem] border-[9px] border-slate-900 bg-slate-950 shadow-2xl shadow-teal-900/20 dark:border-slate-700">
        <div className="relative h-[540px] overflow-hidden rounded-[2rem] bg-slate-100 text-slate-900">
          <div className="flex items-center justify-between bg-slate-900 px-4 pb-2.5 pt-3.5 text-white">
            <span className="flex items-center gap-2 text-sm font-bold"><Icon name="shield" className="h-4 w-4 text-teal-300" />Gate</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">{STEPS[step]}</span>
          </div>

          {step === 0 && (
            <div key="scan" className="absolute inset-x-0 bottom-0 top-[52px] animate-[demo-in_0.5s_ease-out_both] bg-slate-800">
              <div className="absolute inset-0 grid place-items-center"><Sticker /></div>
              <div className="absolute inset-[12%]">
                <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-2xl border-l-4 border-t-4 border-teal-300" />
                <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-2xl border-r-4 border-t-4 border-teal-300" />
                <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-teal-300" />
                <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-2xl border-b-4 border-r-4 border-teal-300" />
                <span className="absolute inset-x-0 h-0.5 animate-[demo-sweep_1.4s_ease-in-out_infinite_alternate] rounded-full bg-teal-300 shadow-[0_0_14px_3px_rgba(94,234,212,0.7)] motion-reduce:hidden" />
              </div>
              <p className="absolute inset-x-0 bottom-5 text-center text-sm font-semibold text-slate-200">Point at the sticker…</p>
            </div>
          )}

          {step === 1 && (
            <div key="verify" className="absolute inset-x-0 bottom-0 top-[52px] animate-[demo-in_0.5s_ease-out_both] space-y-3 p-4">
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Student</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sky-100 text-base font-bold text-sky-700">AT</span>
                  <div className="min-w-0">
                    <p className="truncate font-extrabold leading-tight">Abel Tesfaye</p>
                    <p className="text-xs text-slate-500">UGR/10231/16</p>
                    <p className="text-xs text-slate-500">Pre-Engineering · Section 12</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Device</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-slate-100 text-slate-500"><Icon name="laptop" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold leading-tight">ThinkPad E14</p>
                    <p className="text-xs text-slate-500">LENOVO · PF3K81A2</p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-center text-[10px] leading-tight text-slate-500">Roll no.<b className="block text-sm text-slate-900">1048</b></span>
                </div>
              </div>
              <div className="grid gap-2 pt-1">
                <span className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white"><Icon name="in" className="h-4 w-4" />Register entry</span>
                <span className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700"><Icon name="out" className="h-4 w-4" />Register exit</span>
              </div>
            </div>
          )}

          {step === 2 && (
            <div key="done" className="absolute inset-x-0 bottom-0 top-[52px] grid animate-[demo-in_0.4s_ease-out_both] place-items-center p-6 text-center">
              <div>
                <div className="relative mx-auto grid h-20 w-20 place-items-center">
                  <span className="absolute inset-0 animate-[demo-ring_0.9s_ease-out_forwards] rounded-full bg-green-500/30 motion-reduce:hidden" />
                  <span className="relative grid h-20 w-20 animate-[demo-pop_0.5s_cubic-bezier(0.34,1.56,0.64,1)_both] place-items-center rounded-full bg-green-100 text-green-600 motion-reduce:animate-none">
                    <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-[demo-draw_0.45s_ease-out_0.3s_forwards] [stroke-dasharray:24] [stroke-dashoffset:24] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]" />
                    </svg>
                  </span>
                </div>
                <p className="mt-4 text-xl font-extrabold">Entry registered</p>
                <p className="mt-1 text-sm text-slate-500">ThinkPad E14 entered campus.</p>
                <p className="mt-0.5 text-sm text-slate-500">Saved to Abel’s history.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step switcher */}
      <div className="mt-5 flex justify-center gap-2" role="group" aria-label="Show a step of the demo">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            aria-pressed={step === i}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${step === i ? "bg-teal-600 text-white dark:bg-teal-400 dark:text-teal-950" : "bg-slate-200/70 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"}`}
          >
            {i + 1}. {s}
          </button>
        ))}
      </div>
      <p className="muted mt-2 text-center text-[11px]">Illustration with sample data</p>
    </div>
  );
}