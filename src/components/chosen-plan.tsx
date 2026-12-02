"use client";

import { useSearchParams } from "next/navigation";

// Shows which plan the visitor picked on the home page (?plan=quarter).
export function ChosenPlan({ prefix, names }: { prefix: string; names: Record<string, string> }) {
  const plan = useSearchParams().get("plan");
  const name = plan ? names[plan] : undefined;
  if (!name) return null;
  return (
    <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-2 text-sm">
      <span className="text-mute">{prefix}</span>
      <span className="font-medium">{name}</span>
    </p>
  );
}
