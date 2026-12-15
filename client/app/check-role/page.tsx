
"use client";

import PageLoader from "@/components/loading/PageLoader";
import { api, errorMessage } from "@/lib/api";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface UserType {
    role: string;
    name: string;
    email: string;
    gender: string;
    phone: string;
    created_at: string;
    updated_at: string;
    img: string | null;
};

interface CheckRoleType {
    user: UserType;
};

export default function CheckRole() {
    const { getToken } = useAuth();
    const { isLoaded, isSignedIn, user } = useUser();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const checkRole = async () => {
        try {
            const req = await api<CheckRoleType>(
                "/api/v1/guest/check-role",
                { token: await getToken() }
            );

            router.replace(req.data.user.role.toLowerCase());
        } catch (error) {
            setError(errorMessage(error));
        } finally {
            setLoading(false);
        };
    };

    useEffect(() => {
        if (!isLoaded) return;
        if (!isSignedIn)
            return router.replace("/");

        checkRole();
    }, [isLoaded, isSignedIn, user]);

    if (loading) {
        return (
            <PageLoader
                fullscreen={true}
                title="Checking Role"
                message="Please wait a moment while we check your credentials."
            />
        );
    }

    if (error) {
        return (
            <main className="min-h-screen flex items-center justify-center p-6">
                <div className="w-full max-w-md text-center space-y-5">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 8v4" />
                            <path d="M12 16h.01" />
                        </svg>
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold">
                            Unable to Verify Your Account
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            We couldn't verify your account credentials.
                            Please try again.
                        </p>
                    </div>

                    <p className="text-sm text-red-500 break-words">
                        {error}
                    </p>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => {
                                setError("");
                                setLoading(true);
                                checkRole();
                            }}
                            className="w-full rounded-lg bg-primary px-4 py-3 text-primary-foreground font-medium hover:opacity-90 transition cursor-pointer"
                        >
                            Try Again
                        </button>

                        <button
                            onClick={() => router.replace("/")}
                            className="w-full rounded-lg border px-4 py-3 font-medium hover:bg-muted transition cursor-pointer"
                        >
                            Go Home
                        </button>
                    </div>
                </div>
            </main>
        );
    }

    return null;
}
