"use client";

import { useFormStatus } from "react-dom";

// Submit button that shows progress while the form's server action runs.
export function SaveButton({ label, pending, variant = "solid", className = "" }: { label: string; pending?: string; variant?: "solid" | "outline"; className?: string }) {
  const { pending: busy } = useFormStatus();
  const base = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[0.95rem] font-medium transition-colors disabled:cursor-wait disabled:opacity-70";
  const look = variant === "solid" ? "bg-pine text-paper hover:bg-pine-deep" : "border border-ink/20 hover:border-pine hover:text-pine";
  return (
    <button type="submit" disabled={busy} className={`${base} ${look} ${className}`}>
      {busy ? pending ?? "…" : label}
    </button>
  );
}
