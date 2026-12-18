import type { Metadata } from "next";
import { Icon, type IconName } from "@/components/admin/ui";
import GateDemo from "@/components/home/GateDemo";
import HeroGlow from "@/components/home/HeroGlow";
import HomeAuthButton from "@/components/home/HomeAuthButton";
import HomeNav from "@/components/home/HomeNav";
import Reveal from "@/components/home/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "ASTU PC Tracker: know whose device it is",
  description:
    "Every student laptop gets a QR sticker. Guards scan it at the gate, and anyone who finds a lost device can see where to return it.",
};

const GRADIENT = "bg-[linear-gradient(90deg,#0f7a43,#0d9488_45%,#1d4ed8)] bg-clip-text text-transparent";

const STEPS = [
  { title: "Register", text: "The admin adds the student and their laptop to the system." },
  { title: "Stick", text: "Print the small QR sticker, with the roll number under it, and stick it below the keyboard." },
  { title: "Scan", text: "At the gate, the guard scans the sticker and sees the student and the device at once." },
  { title: "Record", text: "The entry or exit is saved, so every device builds a complete history." },
];

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: "scan", title: "QR stickers, sized to fit", text: "A small printable sticker with the roll number underneath, so every sticker is matched to its owner." },
  { icon: "shield", title: "Built for the gate", text: "Guards scan from a phone browser, see the owner at a glance and register entry or exit in one tap." },
  { icon: "warn", title: "Lost-device alerts", text: "A device marked as lost shows a loud warning to guards, and tells anyone who finds it where to return it." },
  { icon: "clock", title: "Complete history", text: "Every entry and exit is saved and can be browsed by month, for each device and each student." },
  { icon: "users", title: "Student self-service", text: "Students name their devices, report them lost, download a replacement sticker and check the history." },
  { icon: "dept", title: "Admin control", text: "Register students and devices, manage departments and review all gate activity in one place." },
];

const PEOPLE: { icon: IconName; who: string; tone: string; points: string[] }[] = [
  { icon: "laptop", who: "Students", tone: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300", points: ["See all your devices in one place", "Report a device lost in one tap", "Download your QR sticker again"] },
  { icon: "shield", who: "Guards", tone: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", points: ["Scan with the phone camera", "See the owner and the device instantly", "Register entry and exit"] },
  { icon: "dept", who: "Admins", tone: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300", points: ["Register students and devices", "Print stickers with roll numbers", "Review the full gate history"] },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white font-sans text-[15px] leading-relaxed text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <HomeNav />

      {/* ---------------- Hero ---------------- */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,118,110,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
          <div className="absolute -left-24 top-10 h-72 w-72 animate-[drift_18s_ease-in-out_infinite] rounded-full bg-teal-400/25 blur-3xl motion-reduce:animate-none dark:bg-teal-500/15" />
          <div className="absolute right-0 top-32 h-80 w-80 animate-[drift_22s_ease-in-out_-6s_infinite] rounded-full bg-blue-500/20 blur-3xl motion-reduce:animate-none dark:bg-blue-500/15" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 animate-[drift_20s_ease-in-out_-10s_infinite] rounded-full bg-green-400/20 blur-3xl motion-reduce:animate-none dark:bg-green-500/10" />
        </div>
        <HeroGlow />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-32 md:pt-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div>
            {/* <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/70 px-3.5 py-1.5 text-[13px] font-semibold text-teal-800 shadow-sm backdrop-blur dark:border-teal-900 dark:bg-slate-900/60 dark:text-teal-200">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75 motion-reduce:animate-none" /><span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" /></span>
                Built for {SITE.university}
              </span>
            </Reveal> */}
            <Reveal delay={80}>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.1rem]">
                Every laptop on campus, <span className={GRADIENT}>accounted for.</span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-lg text-slate-600 dark:text-slate-300">
                {SITE.name} gives each student’s laptop a QR sticker. Guards scan it at the gate to see exactly whose it is and to record it in or out.
                Anyone who finds a lost device can scan it too.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <HomeAuthButton large />
                <a href="#how" className="btn-secondary px-6 py-3.5 text-base">See how it works</a>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                {["Nothing to install", "Scan with any phone camera", "Lost-device warnings at the gate"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-teal-600 dark:text-teal-400" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={200}><GateDemo /></Reveal>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="scroll-mt-20 border-y border-slate-200/70 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-sm font-bold text-teal-700 dark:text-teal-300">How it works</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">From the registration desk to the gate, in four steps</h2>
          </Reveal>
          <ol className="relative mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div aria-hidden="true" className="absolute left-[12%] right-[12%] top-6 hidden border-t-2 border-dashed border-teal-300/70 dark:border-teal-800 lg:block" />
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 110} className="relative h-full">
                  <div className="card h-full p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,#0f7a43,#0c3b73)] text-lg font-extrabold text-white shadow-md">{i + 1}</span>
                    <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                    <p className="muted mt-1.5 text-sm">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section id="features" className="scroll-mt-20 py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-sm font-bold text-teal-700 dark:text-teal-300">Features</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">Everything the gate, the students and the admin need</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 100} className="h-full">
                <div className="card group h-full p-6 transition duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg dark:hover:border-teal-800">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-100 text-teal-700 transition duration-300 group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950 dark:text-teal-300 dark:group-hover:bg-teal-400 dark:group-hover:text-teal-950">
                    <Icon name={f.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                  <p className="muted mt-1.5 text-sm">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Who it's for ---------------- */}
      <section id="people" className="scroll-mt-20 border-y border-slate-200/70 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-sm font-bold text-teal-700 dark:text-teal-300">Who it’s for</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">One system, three views</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PEOPLE.map((p, i) => (
              <Reveal key={p.who} delay={i * 110} className="h-full">
                <div className="card h-full p-6">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${p.tone}`}><Icon name={p.icon} className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-xl font-extrabold">{p.who}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {p.points.map((t) => (
                      <li key={t} className="flex items-start gap-2.5 text-sm">
                        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Found a device ---------------- */}
      <section id="found" className="scroll-mt-20 py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#0c3b73,#0b2a52_55%,#0f5132)] p-8 text-white shadow-2xl md:p-12">
              <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
              <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="text-sm font-bold text-teal-300">Found a laptop?</p>
                  <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">Scan the sticker under the keyboard.</h2>
                  <p className="mt-4 max-w-lg text-blue-100">
                    Your phone camera opens a page that shows whose device it is. If the owner has reported it lost, the page tells you exactly where to bring it back.
                    No account and no app needed.
                  </p>
                </div>
                <div aria-hidden="true" className="mx-auto w-full max-w-sm rounded-3xl bg-white p-4 text-slate-900 shadow-xl">
                  <div className="rounded-2xl bg-red-600 p-4 text-center text-white">
                    <p className="text-xl font-black uppercase leading-tight">This device is lost</p>
                    <p className="mt-1 text-sm font-semibold text-red-50">Please return it to</p>
                    <p className="mt-0.5 text-lg font-extrabold">{SITE.returnPlace}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3 px-1">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">AT</span>
                    <div className="min-w-0">
                      <p className="truncate font-bold leading-tight">Abel Tesfaye</p>
                      <p className="text-xs text-slate-500">UGR/10231/16 · ThinkPad E14</p>
                    </div>
                  </div>
                  <p className="mt-3 px-1 text-center text-[11px] text-slate-400">Sample data</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Final call to action ---------------- */}
      <section className="relative overflow-hidden border-t border-slate-200/70 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <Reveal className="mx-auto max-w-2xl px-5 text-center">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">Ready to see your devices?</h2>
          <p className="muted mt-3">Sign in with the account the admin gave you. Students, guards and admins each land on their own dashboard.</p>
          <div className="mt-7 flex justify-center"><HomeAuthButton large /></div>
        </Reveal>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-slate-200/70 py-10 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-teal-600 text-white dark:bg-teal-400 dark:text-teal-950"><Icon name="laptop" /></span>
            <div>
              <p className="font-extrabold leading-tight">{SITE.name}</p>
              <p className="muted text-[13px]">Built for {SITE.university}</p>
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#how" className="hover:text-teal-700 dark:hover:text-teal-300">How it works</a>
            <a href="#features" className="hover:text-teal-700 dark:hover:text-teal-300">Features</a>
            <a href="#found" className="hover:text-teal-700 dark:hover:text-teal-300">Found a device?</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}