"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { fdate } from "@/lib/admin/utils";
import { Avatar, Icon } from "@/components/admin/ui";
import type { DevicesType, StudentsType } from "@/lib/types";

interface StudentModalProps {
  student: StudentsType | null;
  onClose: () => void;
  onAddDevice?: (student: StudentsType) => void;
}

export default function StudentModal({ student, onClose, onAddDevice }: StudentModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (!student) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  const devices: DevicesType[] = Array.isArray(student.devices) ? student.devices : [];
  const registered = student.created_at ? fdate(new Date(student.created_at).getTime()) : "—";
  const updated = student.updated_at ? fdate(new Date(student.updated_at).getTime()) : "—";

  const fields: { label: string; value: string }[] = [
    { label: "Student ID", value: student.student_id || "—" },
    { label: "Student code", value: student.student_code || "—" },
    { label: "Department", value: student.department || "—" },
    { label: "Section", value: student.section || "—" },
    { label: "Role", value: student.role || "—" },
    { label: "Username", value: student.username || "—" },
    { label: "Email", value: student.email || "—" },
    { label: "Gender", value: student.gender || "—" },
    { label: "Phone", value: student.phone || "—" },
    { label: "Created by", value: student.created_by || "—" },
    { label: "Registered", value: registered },
    { label: "Updated", value: updated },
  ];

  const handleDeviceClick = (serialNumber: string) => {
    if (!serialNumber) return;
    onClose();
    router.push(`/admin/devices?serial-number=${encodeURIComponent(serialNumber)}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <Avatar name={student.name} />
            <div>
              <h2 id="student-modal-title" className="text-lg font-semibold leading-snug text-white">
                {student.name}
              </h2>
              <p className="text-xs font-medium text-slate-400">{student.student_id}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800/70 hover:text-slate-200"
          >
            <Icon name="x" />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.label} className="grid grid-cols-[110px_1fr] items-baseline gap-2">
              <dt className="text-slate-400">{f.label}</dt>
              <dd className="break-all font-medium text-slate-100">{f.value}</dd>
            </div>
          ))}
        </dl>

        {/* Scrollable devices table */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-white">Devices ({devices.length})</h3>

          {devices.length > 0 ? (
            <div className="mt-2.5 max-h-56 overflow-auto rounded-xl border border-slate-800/90 bg-[#070d19]">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/95 text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5 font-medium">Device</th>
                    <th className="px-3.5 py-2.5 font-medium">Serial</th>
                    <th className="px-3.5 py-2.5 font-medium">R.no</th>
                    <th className="px-3.5 py-2.5 font-medium">Status</th>
                    <th className="px-3.5 py-2.5 font-medium">Added</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {devices.map((d, idx) => (
                    <tr
                      key={`${d.serial_number}-${d.created_at}-${idx}`}
                      onClick={() => handleDeviceClick(d.serial_number)}
                      className="cursor-pointer transition hover:bg-slate-800/60"
                      title={`View ${d.serial_number} in Devices`}
                    >
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium text-slate-100">
                          {d.name?.trim() || d.model || "Unnamed device"}
                        </div>
                        {d.name?.trim() && d.model && (
                          <div className="text-[11px] text-slate-400">{d.model}</div>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-teal-300 underline decoration-teal-500/40 underline-offset-2">
                        {d.serial_number || "—"}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-teal-300 underline decoration-teal-500/40 underline-offset-2">
                        {d.roll_no || "—"}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            d.lost
                              ? "bg-rose-500/15 text-rose-400"
                              : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              d.lost ? "bg-rose-400" : "bg-emerald-400"
                            }`}
                          />
                          {d.lost ? "Lost" : "Active"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-400">
                        {d.created_at ? fdate(new Date(d.created_at).getTime()) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2.5 rounded-xl border border-slate-800/70 bg-[#070d19]/70 px-3.5 py-3 text-xs text-slate-400">
              No devices registered for this student.
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          {onAddDevice && (
            <button
              type="button"
              onClick={() => onAddDevice(student)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
            >
              <Icon name="plus" />
              Add device
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
