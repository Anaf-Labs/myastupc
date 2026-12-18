"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import DeviceName, { hasName } from "@/components/admin/DeviceName";
import { Badge, Icon, Tile, tones } from "@/components/admin/ui";
import ErrorNotice from "@/components/ErrorNotice";
import HistoryTimeline from "@/components/student/HistoryTimeline";
import LoadingButton from "@/components/loading/LoadingButton";
import { Skeleton } from "@/components/loading/Skeleton";
import { api, errorMessage } from "@/lib/api";
import { downloadSticker, renderSticker } from "@/lib/qrSticker";
import { DeviceDeviceType } from "@/lib/types";

interface Props {
  device: DeviceDeviceType & { last_event: "DEVICE_ENTER" | "DEVICE_EXIT" | null } | null;
  onClose: () => void;
  /** Called with the updated device after a rename or a lost / found change, so the page can refresh its list. */
  onChanged: ({ name, serialNumber }: {name: string; serialNumber: string; }) => Promise<{old_name: string; new_name: string;}>;
  setDevices: React.Dispatch<React.SetStateAction<(DeviceDeviceType & {last_event: "DEVICE_ENTER" | "DEVICE_EXIT" | null;})[]>>;
  handleDeviceReport: ({ serialNumber, status }: {serialNumber: string; status: "FOUND" | "LOST"; }) => Promise<{ serial_number: string; status: "FOUND" | "LOST"; }>;
};

interface DeviceHistoryType {
  event: "DEVICE_ENTER" | "DEVICE_EXIT"; 
  created_at: string;
};

export default function MyDeviceModal({ device, onClose, onChanged, setDevices, handleDeviceReport }: Props) {
  const { getToken } = useAuth();
  const serial = device?.serial_number;
  const rollNo = device?.roll_no;

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lostBusy, setLostBusy] = useState(false);
  const [lostError, setLostError] = useState("");

  const [history, setHistory] = useState<DeviceHistoryType[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [reload, setReload] = useState(0);

  const [qr, setQr] = useState<{ src: string; url: string } | null>(null);
  const [qrError, setQrError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // A different device was opened: reset the form.
  useEffect(() => {
    setName(device?.name ?? "");
    setNameMsg(null);
    setLostError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serial]);

  // History
  useEffect(() => {
    if (loadingHistory) return;
    if (!serial) return;
    let cancelled = false;
    setHistory([]);
    setHistoryError("");
    setLoadingHistory(true);
    (async () => {
      try {
        const req = await api<DeviceHistoryType[]>(`/api/v1/student/device/event/${serial}`, { token: await getToken() });
        if (!cancelled) setHistory(req.data);
      } catch (e) {
        if (!cancelled) setHistoryError(errorMessage(e));
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serial, reload]);

  // QR sticker preview
  useEffect(() => {
    if (!serial) return;
    let cancelled = false;
    setQr(null);
    setQrError("");
    renderSticker(serial, rollNo ?? "—")
      .then(({ canvas, url }) => { if (!cancelled) setQr({ src: canvas.toDataURL("image/png"), url }); })
      .catch(() => { if (!cancelled) setQrError("Could not create the QR code."); });
    return () => { cancelled = true; };
  }, [serial, rollNo]);

  useEffect(() => {
    if (!device) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [device, onClose]);

  if (!device) return null;

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const clean = name.trim();
    if (!clean) return setNameMsg({ ok: false, text: "Give the device a name." });
    if (clean === device.name) return setNameMsg({ ok: true, text: "That is already its name." });
    setSaving(true);
    setNameMsg(null);
    try {
      const change = await onChanged({name: clean, serialNumber:device.serial_number});      
      setDevices(prev => 
        prev.map(d => 
          d.serial_number === device.serial_number
            ? { ...d, name: change.new_name }
            : d
        )
      )
      setNameMsg({ ok: true, text: `Name changed to ${change.new_name}` });
    } catch (err) {
      setNameMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const toggleLost = async () => {
    const msg = device.lost
      ? "Mark this device as found? Guards will stop seeing the lost warning."
      : "Report this device as lost? Guards will be warned and will stop anyone taking it off campus.";
    if (!window.confirm(msg)) return;
    setLostBusy(true);
    setLostError("");
    try {
      const report = await handleDeviceReport({serialNumber:device.serial_number, status: device.lost ? "FOUND" : "LOST" });
      setDevices(prev => 
        prev.map(d => 
          d.serial_number === device.serial_number
            ? { ...d, lost: report.status==="LOST"?true:false }
            : d
        )
      );
    } catch (err) {
      setLostError(errorMessage(err));
    } finally {
      setLostBusy(false);
    }
  };

  const download = async () => {
    setDownloading(true);
    setQrError("");
    try {
      await downloadSticker(device.serial_number, device.roll_no);
    } catch {
      setQrError("Could not download the QR code. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const heading = "mb-2 mt-6 text-[15px] font-bold";

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Manage device" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700">
          <Icon name="x" />
        </button>

        {/* Device */}
        <div className="flex items-center gap-3.5 pr-10">
          <Tile icon="laptop" tone={device.lost ? "red" : hasName(device.name) ? "gray" : "amber"} />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold"><DeviceName name={device.name} /></h2>
            <small className="muted break-all">{device.model} · {device.serial_number} · Roll no. {device.roll_no}</small>
          </div>
        </div>

        {/* Name */}
        <h3 className={heading}>Name</h3>
        <form onSubmit={saveName} className="flex flex-wrap gap-2.5">
          <input value={name} onChange={(e) => { setName(e.target.value); setNameMsg(null); }} maxLength={60} placeholder="For example: My ThinkPad" aria-label="Device name" className="input min-w-[180px] flex-1" />
          <LoadingButton loading={saving}>Save name</LoadingButton>
        </form>
        {!hasName(device.name) && !nameMsg && <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">This device has no name yet. A name helps the guards and you tell your devices apart.</p>}
        {nameMsg && <p role={nameMsg.ok ? "status" : "alert"} className={`mt-2 text-sm ${nameMsg.ok ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>{nameMsg.text}</p>}

        {/* Lost or found */}
        <h3 className={heading}>Lost or stolen?</h3>
        {device.lost ? (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/40">
            <p className="flex items-center gap-2 font-bold text-red-800 dark:text-red-200"><Icon name="warn" />Reported lost <Badge tone={tones.red}>Guards are warned</Badge></p>
            <p className="mt-1 text-sm text-red-900 dark:text-red-200">If a guard scans it, they will see a big warning and keep it on campus. Found it? Tell us.</p>
            <LoadingButton loading={lostBusy} onClick={toggleLost} className="btn mt-3">I found it</LoadingButton>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
            <p className="text-sm">Report it right away. Guards will see a loud warning whenever its QR code is scanned.</p>
            <LoadingButton loading={lostBusy} onClick={toggleLost} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-950/40">
              Report as lost
            </LoadingButton>
          </div>
        )}
        {lostError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{lostError}</p>}

        {/* QR sticker */}
        <h3 className={heading}>QR sticker</h3>
        <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr.src} alt={`QR sticker for roll number ${device.roll_no}`} className="h-24 w-auto shrink-0 rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
            ) : (
              <Skeleton className="h-24 w-[76px] shrink-0 rounded-lg" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm">Lost your sticker? Download it and print it about 25 mm wide. Anyone who scans it sees whose device it is.</p>
            </div>
          </div>
          <LoadingButton loading={downloading} disabled={!qr} onClick={download} className="btn-secondary mt-3">Download QR</LoadingButton>
          {qrError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{qrError}</p>}
        </div>

        {/* History */}
        <h3 className={heading}>Gate history {!loadingHistory && !historyError && <span className="muted font-normal">({history.length})</span>}</h3>
        {loadingHistory && (
          <div role="status" aria-busy="true" className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3"><Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
            ))}
            <span className="sr-only">Loading history…</span>
          </div>
        )}
        {historyError && <ErrorNotice message={historyError} onRetry={() => setReload((n) => n + 1)} />}
        {!loadingHistory && !historyError && <HistoryTimeline events={history} empty="This device hasn’t entered or left campus yet." />}
      </div>
    </div>
  );
};