"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Avatar, Badge, Icon, Tile, tones } from "@/components/admin/ui";
import DeviceName, { hasName } from "@/components/admin/DeviceName";
import ErrorNotice from "@/components/ErrorNotice";
import { Skeleton } from "@/components/loading/Skeleton";
import LoadingButton from "@/components/loading/LoadingButton";
import { ftime } from "@/lib/admin/utils";
import { api, errorMessage } from "@/lib/api";
import { formatName } from "@/lib/helper";
import { downloadSticker, renderSticker } from "@/lib/qrSticker";
import { AllDeviceType, DevicesType } from "@/lib/types";


interface EventsType {
  event: "DEVICE_ENTER" | "DEVICE_EXIT";
  created_at: string;
  created_by: string;
};

interface GetHistoryType {
  device: DevicesType;
  events: EventsType[]
};

const isIn = (e: EventsType) => e.event === "DEVICE_ENTER";
const dayLabel = (t: string) => new Date(t).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
// If the server sends an ID instead of a name for `created_by`, we recognise it and show it in a neutral way.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const timeLabel = (t: string) => new Date(t).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

export default function DeviceModal({ item, onClose }: { item: AllDeviceType | null; onClose: () => void }) {
  const { getToken } = useAuth();
  const [history, setHistory] = useState<EventsType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [qr, setQr] = useState<{ src: string; url: string } | null>(null);
  const [qrError, setQrError] = useState("");
  const [downloading, setDownloading] = useState(false);

  const serialNumber = item?.device.serial_number||"";
  const rollNo = item?.device.roll_no;

  // Load the history each time a different device is opened (or "Try again" is pressed).
  useEffect(() => {
    if (!serialNumber) return;
    let cancelled = false; // ignore answers that arrive after the modal moved on
    setHistory([]);
    setError("");
    setLoading(true);
    (async () => {
      try {
        const req = await api<GetHistoryType>(`/api/v1/admin/event/device/${serialNumber}`, { token: await getToken() });
        setHistory(req.data.events);
        if (!cancelled) setHistory(req.data.events ?? []);
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber, reload]);

  // Draw the QR sticker preview each time a different device is opened.
  useEffect(() => {
    if (!serialNumber) return;
    let cancelled = false;
    setQr(null);
    setQrError("");
    renderSticker(serialNumber, rollNo ?? "—")
      .then(({ canvas, url }) => { if (!cancelled) setQr({ src: canvas.toDataURL("image/png"), url }); })
      .catch(() => { if (!cancelled) setQrError("Could not create the QR code."); });
    return () => { cancelled = true; };
  }, [serialNumber, rollNo]);

  useEffect(() => {
    if (!item) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [item, onClose]);

  if (!item) return null;
  const { user, student, device } = item;
  const creator = device.created_by?.trim();
  const creatorIsId = !!creator && UUID.test(creator);

  // Newest first, grouped by day.
  const sorted = [...history].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const days: { label: string; events: EventsType[] }[] = [];
  for (const e of sorted) {
    const label = dayLabel(e.created_at);
    const last = days[days.length - 1];
    if (last && last.label === label) last.events.push(e);
    else days.push({ label, events: [e] });
  }
  const latest = sorted[0];

  const download = async () => {
    if (!serialNumber) return;
    setDownloading(true);
    setQrError("");
    try {
      await downloadSticker(serialNumber, rollNo ?? "—");
    } catch {
      setQrError("Could not download the QR code. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Device history" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700">
          <Icon name="x" />
        </button>

        {/* Device */}
        <div className="flex items-center gap-3.5 pr-10">
          <Tile icon="laptop" tone={hasName(device.name) ? "gray" : "amber"} />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold"><DeviceName name={device.name} /></h2>
            <small className="muted">{device.model} · {device.serial_number}</small>
          </div>
        </div>

        {/* Owner */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{formatName(user.name)}</p>
            <small className="muted">{student.student_id} · {student.department}</small>
          </div>
          <Link href={`/admin/students?id=${encodeURIComponent(student.student_id)}`} className="shrink-0 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
            View student
          </Link>
        </div>

        {/* Who registered it */}
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
          {creator && !creatorIsId ? <Avatar name={creator} /> : <Tile icon="users" />}
          <div className="min-w-0 flex-1">
            <p className="muted text-[13px]">Registered by</p>
            {!creator ? (
              <p className="font-semibold">Unknown</p>
            ) : creatorIsId ? (
              <p className="truncate font-mono text-sm font-semibold" title={creator}>{creator.slice(0, 8)}…</p>
            ) : (
              <p className="truncate font-semibold">{formatName(creator)}</p>
            )}
          </div>
          {device.created_at && <time className="muted shrink-0 text-[13px]">{ftime(new Date(device.created_at).getTime())}</time>}
        </div>

        {/* QR sticker */}
        <div className="mt-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr.src} alt={`QR sticker for roll number ${device.roll_no}`} className="h-24 w-auto shrink-0 rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
            ) : (
              <Skeleton className="h-24 w-[76px] shrink-0 rounded-lg" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold">QR sticker</p>
              <small className="muted">Print it about 25 mm wide and stick it under the keyboard. Guards scan it at the gate.</small>
            </div>
            <LoadingButton loading={downloading} disabled={!qr} onClick={download} className="btn-secondary shrink-0">Download QR</LoadingButton>
          </div>
          {qr && <p className="muted mt-2 break-all font-mono text-[11px]">Opens: {qr.url}</p>}
          {qrError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{qrError}</p>}
        </div>

        {/* Where is it now? */}
        {!loading && !error && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
            <div>
              <p className="muted text-[13px]">Right now</p>
              {latest ? <small className="muted">since {ftime(new Date(latest.created_at).getTime())}</small> : <small className="muted">No gate activity yet</small>}
            </div>
            {latest && (isIn(latest) ? <Badge tone={tones.green}>On campus</Badge> : <Badge tone={tones.gray}>Outside</Badge>)}
          </div>
        )}

        {/* History */}
        <h3 className="mb-2 mt-6 text-[15px] font-bold">Gate history {!loading && !error && <span className="muted font-normal">({history.length})</span>}</h3>

        {loading && (
          <div role="status" aria-busy="true" className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3"><Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
            ))}
            <span className="sr-only">Loading history…</span>
          </div>
        )}

        {error && <ErrorNotice message={error} onRetry={() => setReload((n) => n + 1)} />}

        {!loading && !error && !days.length && (
          <p className="muted px-1 py-5 text-center">This device hasn’t entered or left campus yet.</p>
        )}

        {!loading && !error && days.map((day) => (
          <section key={day.label} className="mb-3">
            <p className="muted mb-1 text-[13px] font-semibold">{day.label}</p>
            <ul>
              {day.events.map((e, i) => {
                const entered = isIn(e);
                return (
                  <li
                    key={`${e.created_at}-${i}`}
                    className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0 dark:border-slate-800"
                  >
                    <Tile icon={entered ? "in" : "out"} tone={entered ? "green" : "gray"} />

                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        {entered ? "Entered campus" : "Left campus"}
                      </span>

                      <small className="muted block">
                        Recorded by:{" "}
                        <span className="font-medium">
                          {e.created_by?.trim()
                            ? formatName(e.created_by)
                            : "Unknown"}
                        </span>
                      </small>
                    </span>

                    <time className="muted shrink-0 text-[13px]">
                      {timeLabel(e.created_at)}
                    </time>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}