"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./ui";

const NAV: { href: string; label: string; short: string; icon: IconName }[] = [
  { href: "/admin", label: "Dashboard", short: "Home", icon: "dash" },
  { href: "/admin/students", label: "Students", short: "Students", icon: "users" },
  { href: "/admin/register-student", label: "Register student", short: "Register", icon: "add" },
  { href: "/admin/devices", label: "Devices", short: "Devices", icon: "laptop" },
  { href: "/admin/gate-activity", label: "Gate activity", short: "Gate", icon: "log" },
  { href: "/admin/departments", label: "Departments", short: "Depts", icon: "dept" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex justify-around bg-slate-900 px-1 pt-1.5 pb-[max(env(safe-area-inset-bottom),6px)] text-slate-300 dark:bg-slate-950 md:sticky md:top-0 md:h-screen md:flex-col md:justify-start md:gap-1 md:self-start md:p-3.5 md:pt-6">
      <Link href="/admin" className="mb-5 hidden items-center gap-3 px-2 md:flex">
        <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-teal-500 text-teal-950"><Icon name="laptop" className="h-5 w-5" /></span>
        <span><b className="block leading-tight text-white">PC Tracker</b><small className="text-slate-400">ASTU admin</small></span>
      </Link>
      {NAV.map((n) => {
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium hover:bg-white/5 hover:text-white md:flex-none md:flex-row md:gap-3 md:rounded-[10px] md:px-3 md:py-2.5 md:text-[15px] ${active ? "bg-white/10 font-semibold text-white [&_svg]:text-teal-300" : ""}`}>
            <Icon name={n.icon} />
            <span className="md:hidden">{n.short}</span><span className="hidden md:inline">{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
