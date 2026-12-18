"use client";

import Link from "next/link";
import { SignInButton, useUser } from "@clerk/nextjs";

/** "Sign in" for visitors, "Open my dashboard" (the right one for their role) for people who are signed in. */
export default function HomeAuthButton({ large = false }: { large?: boolean }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const cls = large ? "btn px-6 py-3.5 text-base" : "btn";

  if (!isLoaded) return <span aria-hidden="true" className={`${cls} pointer-events-none opacity-60`}>Sign in</span>; // same size, so nothing jumps
  if (isSignedIn) {
    const role = user?.publicMetadata?.role as string | undefined;
    return <Link href={"/check-role"} className={cls}>Open my dashboard</Link>;
  }
  return (
    <SignInButton mode="modal">
      <button className={cls}>Sign in</button>
    </SignInButton>
  );
}