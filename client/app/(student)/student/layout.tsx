import type { ReactNode } from "react";
import StudentNav from "@/components/student/Navbar";
import Topbar from "@/components/admin/Topbar";

// The navigation and top bar stay in place while the page in the middle changes.
export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-[15px] leading-relaxed text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100 md:grid md:grid-cols-[248px_1fr]">
      <StudentNav />
      <div className="min-w-0">
        <Topbar />
        <main className="mx-auto w-full max-w-4xl px-4 pb-28 pt-6 md:px-9 md:pb-12 md:pt-8">{children}</main>
      </div>
    </div>
  );
}