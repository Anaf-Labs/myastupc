"use client";

import type { FormEvent } from "react";
import PageHeader from "@/components/admin/PageHeader";
import { LogItem } from "@/components/admin/parts";
import { Empty, Icon } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";
import { dn, formData } from "@/lib/admin/utils";

export default function GateActivityPage() {
  const { db, stu, logEvent } = useAdmin();
  const rows = [...db.log].sort((a, b) => b.at - a.at).slice(0, 40);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formData(e.currentTarget);
    logEvent(v.device, v.type as "IN" | "OUT");
  };

  return (
    <>
      <PageHeader title="Gate activity" sub="Record devices entering or leaving campus." />
      <form onSubmit={submit} className="card mb-5 grid gap-4 p-5 sm:grid-cols-2 md:p-[22px]">
        <label className="field">Device
          <select name="device" required className="input">
            {db.devices.map((d) => <option key={d.id} value={d.id}>{dn(d)} ({stu(d.owner)?.name})</option>)}
          </select>
        </label>
        <label className="field">Event
          <select name="type" className="input"><option value="IN">Entering campus</option><option value="OUT">Leaving campus</option></select>
        </label>
        <div className="sm:col-span-2"><button className="btn"><Icon name="log" />Log event</button></div>
      </form>
      <section className="card p-5 md:p-[22px]">
        <h2 className="mb-2 text-[16.5px] font-bold">History</h2>
        {rows.length ? <ul>{rows.map((l) => <LogItem key={l.id} entry={l} />)}</ul> : <Empty>Nothing logged yet.</Empty>}
      </section>
    </>
  );
}