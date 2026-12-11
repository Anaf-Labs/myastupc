"use client"
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";


export default function AdminLayout({children}: {children: React.ReactNode}) {
    const { isLoaded, isSignedIn, user } = useUser();
    const { getToken } = useAuth();
    const router = useRouter();

    // useEffect(() => {
    //     if (!isLoaded) return;

    //     if (!isSignedIn)
    //         router.replace("/");

    // }, [isLoaded, isSignedIn, router]);



    return children;
};