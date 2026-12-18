"use client";

import { useEffect, useRef } from "react";

/** A soft light that follows the pointer over the hero. Skipped on touch screens and for visitors who prefer less motion. */
export default function HeroGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
      el.style.opacity = "1";
    };
    const leave = () => { el.style.opacity = "0"; };
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", leave);
    return () => { parent.removeEventListener("pointermove", move); parent.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
      style={{ background: "radial-gradient(420px circle at var(--x, 50%) var(--y, 30%), rgba(13,148,136,0.16), transparent 70%)" }}
    />
  );
}