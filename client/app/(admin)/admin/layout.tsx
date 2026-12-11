import React from "react";
import { Metadata } from "next";
import AdminLayout from "@/components/admin";

export const metadata: Metadata = {
    title: "Admin",
};

export default function Layout({children}: {children: React.ReactNode}) {
    return <AdminLayout children={children} />
};