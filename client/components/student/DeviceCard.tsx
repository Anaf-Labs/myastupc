import DeviceName, { hasName } from "@/components/admin/DeviceName";
import { Badge, Tile, tones } from "@/components/admin/ui";
import LoadingButton from "@/components/loading/LoadingButton";
import { DeviceDeviceType } from "@/lib/types";

interface DeviceCardType {
  device: DeviceDeviceType & { last_event: "DEVICE_ENTER" | "DEVICE_EXIT" | null }
  busy?: boolean; 
  onManage: () => void; 
  onToggleLost: () => void;
};

const redButton =
  "inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-950/40";

/** One of the student's devices, with the two actions they need most: manage it, or report it lost / found. */
export default function DeviceCard({device, busy, onManage, onToggleLost,}: DeviceCardType) {
  const inside = device?.last_event?.toUpperCase() === "DEVICE_ENTER";
  return (
    <article className={`card flex flex-col gap-4 p-5 ${device.lost ? "!border-2 !border-red-500" : ""}`}>
      <div className="flex items-start gap-3.5">
        <Tile icon="laptop" tone={device.lost ? "red" : hasName(device.name) ? "gray" : "amber"} />
        <div className="min-w-0 flex-1">
          <p className="text-lg"><DeviceName name={device.name} /></p>
          <p className="muted break-all text-sm">{device.model} · {device.serial_number}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-slate-100 px-3 py-1.5 text-center dark:bg-slate-800">
          <p className="muted text-[11px] leading-tight">Roll no.</p>
          <p className="text-xl font-extrabold leading-tight tabular-nums">{device.roll_no}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {device.lost && <Badge tone={tones.red}>Reported lost</Badge>}
        {device.last_event
          ? inside ? <Badge tone={tones.green}>Inside campus</Badge> : <Badge tone={tones.gray}>Outside campus</Badge>
          : <Badge tone={tones.gray}>Not seen at the gate yet</Badge>}
        {!hasName(device.name) && <Badge tone={tones.amber}>Needs a name</Badge>}
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <button onClick={onManage} className="btn-secondary cursor-pointer">Manage</button>
        <LoadingButton loading={busy} onClick={onToggleLost} className={device.lost ? "btn" : redButton}>
          {device.lost ? "I found it" : "Report lost"}
        </LoadingButton>
      </div>
    </article>
  );
}