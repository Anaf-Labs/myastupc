"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/admin/ui";
import type { StudentsType } from "@/lib/types";

export interface NewDevicePayload {
  owner: string;
  type: "Laptop" | "Tablet";
  color: string;
  brand: string;
  model: string;
  serial_number: string;
}

interface AddDeviceModalProps {
  open: boolean;
  students?: StudentsType[];
  defaultStudent?: StudentsType | null;
  onClose: () => void;
  onSubmit: (payload: NewDevicePayload) => Promise<void> | void;
}

export default function AddDeviceModal({
  open,
  students = [],
  defaultStudent = null,
  onClose,
  onSubmit,
}: AddDeviceModalProps) {
  const [owner, setOwner] = useState("");
  const [type, setType] = useState<"Laptop" | "Tablet">("Laptop");
  const [color, setColor] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const ownerOptions: StudentsType[] = defaultStudent
    ? [
        defaultStudent,
        ...students.filter((s) => s.student_id !== defaultStudent.student_id),
      ]
    : students;

  useEffect(() => {
    if (!open) return;
    setOwner(defaultStudent?.student_id ?? students[0]?.student_id ?? "");
    setType("Laptop");
    setColor("");
    setBrand("");
    setModel("");
    setSerialNumber("");
    setError("");
    setSubmitting(false);
  }, [open, defaultStudent, students]);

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
        owner,
        type,
        color: color.trim(),
        brand: brand.trim(),
        model: model.trim(),
        serial_number: serialNumber.trim(),
      });
      onClose();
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
              Owner
            </label>
            <select
              id="device-owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-teal-500"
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

          {/* Type & Color */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="device-type" className="mb-1.5 block text-xs font-medium text-slate-300">
                Type
              </label>
              <select
                id="device-type"
                value={type}
                onChange={(e) => setType(e.target.value as "Laptop" | "Tablet")}
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-teal-500"
              >
                <option value="Laptop">Laptop</option>
                <option value="Tablet">Tablet</option>
              </select>
            </div>

            <div>
              <label htmlFor="device-color" className="mb-1.5 block text-xs font-medium text-slate-300">
                Color
              </label>
              <input
                id="device-color"
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Silver"
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-teal-500"
              />
            </div>
          </div>

          {/* Brand & Model */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="device-brand" className="mb-1.5 block text-xs font-medium text-slate-300">
                Brand
              </label>
              <input
                id="device-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Lenovo"
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-teal-500"
              />
            </div>

            <div>
              <label htmlFor="device-model" className="mb-1.5 block text-xs font-medium text-slate-300">
                Model
              </label>
              <input
                id="device-model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="ThinkPad E14"
                className="w-full rounded-xl border border-slate-800 bg-[#070d19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-teal-500"
              />
            </div>
          </div>

          {/* Serial number */}
          <div>
            <label htmlFor="device-serial" className="mb-1.5 block text-xs font-medium text-slate-300">
              Serial number
            </label>
            <input
              id="device-serial"
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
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
      </div>
    </div>
  );
}
