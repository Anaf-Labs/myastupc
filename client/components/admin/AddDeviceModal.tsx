"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/admin/ui";
import type { StudentsType } from "@/lib/types";
import { ApiSuccess } from "@/lib/api";

export type DeviceModelOption =
  | "HP"
  | "DELL"
  | "ACER"
  | "ASUS"
  | "LENOVO"
  | "SAMSUNG"
  | "OTHER";

const DEVICE_MODELS: DeviceModelOption[] = [
  "HP",
  "DELL",
  "ACER",
  "ASUS",
  "LENOVO",
  "SAMSUNG",
  "OTHER",
];

export interface NewDevicePayload {
  id: string;
  name: string;
  model: DeviceModelOption;
  serialNumber: string;
}

interface AddDeviceModalProps {
  open: boolean;
  students?: StudentsType[];
  defaultStudent?: StudentsType | null;
  onClose: () => void;
  /** Throw (or let the API call throw) to show an error in the modal. Resolve to show the success screen. */
  onSubmit: ({
    id,
    name,
    model,
    serialNumber,
  }: {
    id: string;
    name: string;
    model: DeviceModelOption;
    serialNumber: string;
  }) => Promise<ApiSuccess<undefined>>;
  /** Called right after a device was saved, so the page can reload its list. */
  onAdded?: () => void;
}

export default function AddDeviceModal({
  open,
  students = [],
  defaultStudent = null,
  onClose,
  onSubmit,
  onAdded,
}: AddDeviceModalProps) {
  const [owner, setOwner] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState<DeviceModelOption>("ASUS");
  const [serialNumber, setSerialNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ name: string; model: string; serial: string; owner: string } | null>(null);

  const ownerOptions: StudentsType[] = defaultStudent
    ? [
        defaultStudent,
        ...students.filter((s) => s.student_id !== defaultStudent.student_id),
      ]
    : students;

  const resetForm = () => {
    setBrand("");
    setModel("ASUS");
    setSerialNumber("");
    setError("");
    setSubmitting(false);
  };

  useEffect(() => {
    if (!open) return;
    setOwner(defaultStudent?.student_id ?? students[0]?.student_id ?? "");
    resetForm();
  }, [open, defaultStudent, students]);

  // Only clear the success screen when the modal is opened again. (Not in the effect above: it also runs
  // when the page reloads its student list after a save, and that would wipe the success message.)
  useEffect(() => {
    if (open) setDone(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!serialNumber.trim()) {
      setError("Serial number is required.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        id: owner,
        name: brand.trim(),
        model,
        serialNumber: serialNumber.trim(),
      });
      const ownerName = ownerOptions.find((s) => s.student_id === owner)?.name ?? owner;
      setDone({ name: brand.trim(), model, serial: serialNumber.trim(), owner: ownerName });
      onAdded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save device.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-device-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          /* ---------- Success screen ---------- */
          <div role="status" aria-live="polite" className="py-2 text-center">
            <div className="relative mx-auto grid h-16 w-16 place-items-center">
              <span className="absolute inset-0 animate-[ring_0.9s_ease-out_forwards] rounded-full bg-green-500/30 motion-reduce:hidden" />
              <span className="relative grid h-16 w-16 animate-[pop_0.5s_cubic-bezier(0.34,1.56,0.64,1)_both] place-items-center rounded-full bg-green-500/15 text-green-400 motion-reduce:animate-none">
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-[draw_0.45s_ease-out_0.3s_forwards] [stroke-dasharray:24] [stroke-dashoffset:24] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]" />
                </svg>
              </span>
            </div>

            <h2 id="add-device-modal-title" className="mt-4 text-lg font-semibold text-white">
              Device added successfully
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {done.name || "The device"} now belongs to {done.owner}.
            </p>

            <dl className="mt-5 grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 rounded-xl border border-slate-800 bg-[#070d19] p-4 text-left text-sm">
              <dt className="text-slate-400">Name</dt>
              <dd className="font-medium text-slate-100">{done.name || <span className="italic text-amber-300">No name</span>}</dd>
              <dt className="text-slate-400">Model</dt>
              <dd className="font-medium text-slate-100">{done.model}</dd>
              <dt className="text-slate-400">Serial number</dt>
              <dd className="break-all font-mono font-medium text-slate-100">{done.serial}</dd>
              <dt className="text-slate-400">Owner</dt>
              <dd className="font-medium text-slate-100">{done.owner}</dd>
            </dl>

            <div className="mt-6 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => { resetForm(); setDone(null); }}
                className="cursor-pointer rounded-xl bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                Add another device
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="add-device-modal-title" className="text-lg font-semibold text-white">
              Add a device
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Link a laptop or tablet to a student.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800/70 hover:text-slate-200 disabled:opacity-50"
          >
            <Icon name="x" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Owner */}
          <div>
            <label htmlFor="device-owner" className="mb-1.5 block text-xs font-medium text-slate-300">
              <span>Owner <span className="text-red-700">*</span> </span>
            </label>
            <select
              id="device-owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-teal-500"
              disabled
            >
              {ownerOptions.length > 0 ? (
                ownerOptions.map((s) => (
                  <option key={s.student_id} value={s.student_id}>
                    {s.name} ({s.student_id})
                  </option>
                ))
              ) : (
                <option value="">No student selected</option>
              )}
            </select>
          </div>

          {/* Name & Model */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="device-brand" className="mb-1.5 block text-xs font-medium text-slate-300">
                Name
              </label>
              <input
                id="device-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="ThinkPad E14"
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-teal-500"
              />
            </div>

            <div>
              <label htmlFor="device-model" className="mb-1.5 block text-xs font-medium text-slate-300">
                <span>Model <span className="text-red-700">*</span> </span>
              </label>
              <select
                id="device-model"
                value={model}
                onChange={(e) => setModel(e.target.value as DeviceModelOption)}
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-teal-500"
              >
                {DEVICE_MODELS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Serial number */}
          <div>
            <label htmlFor="device-serial" className="mb-1.5 block text-xs font-medium text-slate-300">
              <span>Serial number <span className="text-red-700">*</span> </span>
            </label>
            <input
              id="device-serial"
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
              placeholder="Enter serial number"
              className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 outline-none transition focus:border-teal-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Save device"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
          </>
        )}
      </div>
    </div>
  );
}