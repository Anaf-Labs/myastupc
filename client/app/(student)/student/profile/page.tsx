"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import PageHeader from "@/components/admin/PageHeader";
import ErrorNotice from "@/components/ErrorNotice";
import Photo from "@/components/guard/Photo";
import LoadingButton from "@/components/loading/LoadingButton";
import { Skeleton } from "@/components/loading/Skeleton";
import { api, errorMessage } from "@/lib/api";
import { formatName } from "@/lib/helper";
import { getMe, updateMe, type MyProfile } from "@/lib/student";

interface Props {
  student_id: string;
  student_code: string | null;
  department: string;
  created_at: string;
  updated_at: string;
  section: string;
  name: string;
  phone: string;
  role: string;
  email: string;
  img: string | null;
};

const date = (t: string) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

export default function StudentProfilePage() {
  const { getToken } = useAuth();
  const { openUserProfile } = useClerk();

  const [me, setMe] = useState<Props | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // get profile
  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    (async () => {
      try {
        // const m = await getMe(await getToken());
        const req = await api<Props>("/api/v1/student/", { token: await getToken() });
        if (cancelled) return;
        setMe(req.data);
        setPhone(req.data.phone ?? "");
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);

  const savePhone = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{9,15}$/.test(phone)) return setMsg({ ok: false, text: "Enter a valid phone number, digits only." });
    setSaving(true);
    setMsg(null);
    try {
      // setMe(await updateMe({ phone }, await getToken()));
      setMsg({ ok: true, text: "Phone number saved." });
    } catch (err) {
      setMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const rows: [string, string][] = me
    ? [
        ["Student ID", me.student_id],
        ["Student code", me.student_code || "None"],
        ["Department", me.department],
        ["Section", me.section || "None"],
        ["Email", me.email],
        ["Registered", date(me.created_at)],
      ]
    : [];

  return (
    <>
      <PageHeader title="Profile" sub="Your details. Name, ID and department can only be changed by the admin." />

      {error && <ErrorNotice message={error} onRetry={() => setReload((n) => n + 1)} />}

      {loading && !error && (
        <div role="status" aria-busy="true" className="space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <span className="sr-only">Loading…</span>
        </div>
      )}

      {me && !error && (
        <>
          <section className="card mb-4 p-5 md:p-[22px]">
            <div className="flex items-center gap-4">
              <Photo name={me.name} src={me?.img} large />
              <div className="min-w-0">
                <h2 className="truncate text-xl font-extrabold leading-tight">{formatName(me.name)}</h2>
                <p className="muted text-sm">Student</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2.5">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="muted">{k}</dt>
                  <dd className="min-w-0 break-words font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card mb-4 p-5 md:p-[22px]">
            <h2 className="mb-1 text-[16.5px] font-bold">Phone number</h2>
            <p className="muted mb-3 text-sm">Guards may call this number if there is a problem with one of your devices.</p>
            <form onSubmit={savePhone} className="flex flex-wrap gap-2.5">
              <input
                type="tel" inputMode="numeric" value={phone} aria-label="Phone number" placeholder="09…" autoComplete="tel"
                onChange={(e) => { if (e.target.value === "" || /^\d+$/.test(e.target.value)) { setPhone(e.target.value); setMsg(null); } }}
                className="input min-w-[180px] flex-1"
              />
              <LoadingButton loading={saving}>Save</LoadingButton>
            </form>
            {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-2 text-sm ${msg.ok ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>{msg.text}</p>}
          </section>

          <section className="card p-5 md:p-[22px]">
            <h2 className="mb-1 text-[16.5px] font-bold">Password</h2>
            <p className="muted mb-3 text-sm">To change your password, click on your profile icon and navigate to manage account. Then click on security. Then click on update password.</p>
            {/* <button onClick={() => openUserProfile()} className="btn-secondary">Change password</button> */}
          </section>
        </>
      )}
    </>
  );
}