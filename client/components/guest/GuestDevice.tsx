import DeviceName, { hasName } from "@/components/admin/DeviceName";
import { Icon, Tile } from "@/components/admin/ui";
import Photo from "@/components/guard/Photo";
import { formatName } from "@/lib/helper";
import type { PublicDeviceInfo } from "@/lib/guard";
import { SITE } from "@/lib/site";

/** The big red box for a lost device: what happened, and exactly where to bring it. */
export function LostBox() {
  return (
    <section role="alert" className="mb-5 overflow-hidden rounded-3xl border-4 border-red-600 bg-white shadow-xl shadow-red-600/20 dark:bg-slate-900">
      <div className="bg-red-600 px-5 py-6 text-center text-white">
        <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-white text-red-600"><Icon name="warn" className="h-8 w-8" /></span>
        <h2 className="text-3xl font-black uppercase leading-tight tracking-tight">This device is lost</h2>
        <p className="mt-1.5 font-semibold text-red-50">The owner is looking for it.</p>
      </div>
      <div className="p-5 text-center">
        <p className="muted text-sm font-semibold">Please return it to</p>
        <p className="mt-1 text-2xl font-extrabold leading-tight">{SITE.returnPlace}</p>
        {SITE.returnPhone && (
          <a href={`tel:${SITE.returnPhone}`} className="btn mt-4 w-full justify-center py-3.5 text-base">Call {SITE.returnPhone}</a>
        )}
        <p className="muted mt-4 text-sm">Thank you for helping a student get their device back.</p>
      </div>
    </section>
  );
}

/** Who owns this device, and what it is. Shows only what a stranger may see. */
export default function GuestDevice({ info }: { info: PublicDeviceInfo }) {
  const { student, device } = info;
  return (
    <>
      {device.lost && <LostBox />}

      <section className="card mb-4 p-5">
        <p className="muted mb-3 text-[13px] font-semibold">This device belongs to</p>
        <div className="flex items-center gap-4">
          <Photo name={student.name} src={student.img} large />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold leading-tight">{formatName(student.name)}</h1>
            <p className="muted text-sm">{student.student_id}</p>
            <p className="muted text-sm">{student.department}</p>
          </div>
        </div>
      </section>

      <section className="card mb-5 p-5">
        <p className="muted mb-3 text-[13px] font-semibold">The device</p>
        <div className="flex items-center gap-3.5">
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
      </section>

      <p className="muted text-center text-[13px]">Only basic details are shown, to protect the owner’s privacy.</p>
    </>
  );
}