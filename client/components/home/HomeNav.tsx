"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/admin/ui";
import HomeAuthButton from "@/components/home/HomeAuthButton";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#people", label: "Who it’s for" },
  { href: "#found", label: "Found a device?" },
];

export default function HomeNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-all duration-300 ${scrolled ? "border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-3" aria-label="ASTU PC Tracker, home">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-teal-600 text-white shadow-sm dark:bg-teal-400 dark:text-teal-950"><Icon name="laptop" className="h-5 w-5" /></span>
          <span className="font-extrabold tracking-tight">ASTU PC Tracker</span>
        </Link>
        <nav aria-label="Sections" className="hidden items-center gap-7 text-sm font-semibold text-slate-600 dark:text-slate-300 md:flex">
          {LINKS.map((l) => <a key={l.href} href={l.href} className="transition hover:text-teal-700 dark:hover:text-teal-300">{l.label}</a>)}
        </nav>
        <HomeAuthButton />
      </div>
    </header>
  );
}