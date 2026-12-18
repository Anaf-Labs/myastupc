import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Whose device is this? | ASTU PC Tracker",
  robots: { index: false, follow: false }, // these pages are for people holding a device, not for search engines
};

export default function GuestLayout({ children }: { children: ReactNode }) {
  return children;
}