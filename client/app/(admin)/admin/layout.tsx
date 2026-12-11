import type { ReactNode } from "react";
import { AdminProvider } from "@/lib/admin/store";
import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import AdminGate from "@/components/admin/AdminGate";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminProvider>
      <div className="min-h-screen bg-slate-100 font-sans text-[15px] leading-relaxed text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100 md:grid md:grid-cols-[248px_1fr]">
        <Sidebar />
        <div className="min-w-0">
          <Topbar />
          <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-9 md:pb-12 md:pt-8">
            <AdminGate>{children}</AdminGate>
          </main>
        </div>
      </div>
    </AdminProvider>
  );
};