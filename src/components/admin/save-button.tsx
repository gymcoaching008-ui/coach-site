"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

// Submit button for coach forms: shows progress while saving, then a short
// "Saved" tick so the coach knows it worked.
export function SaveButton({
  label,
  pending,
  saved = "✓",
  variant = "solid",
  className = "",
}: {
  label: string;
  pending?: string;
  saved?: string;
  variant?: "solid" | "outline";
  className?: string;
}) {
  const { pending: busy } = useFormStatus();
  const wasBusy = useRef(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (wasBusy.current && !busy) {
      setJustSaved(true);
      const t = setTimeout(() => setJustSaved(false), 2200);
      wasBusy.current = false;
      return () => clearTimeout(t);
    }
    if (busy) wasBusy.current = true;
  }, [busy]);

  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.95rem] font-medium transition-colors disabled:cursor-wait disabled:opacity-70";
  const look = variant === "solid" ? "bg-pine text-paper hover:bg-pine-deep" : "border border-ink/20 hover:border-pine hover:text-pine";
  return (
    <span className="inline-flex items-center gap-3">
      <button type="submit" disabled={busy} className={`${base} ${look} ${className}`}>
        {busy ? pending ?? "…" : label}
      </button>
      <span role="status" aria-live="polite" className={`text-sm text-pine transition-opacity duration-300 ${justSaved ? "opacity-100" : "opacity-0"}`}>
        {justSaved ? `✓ ${saved}` : ""}
      </span>
    </span>
  );
}
