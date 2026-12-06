"use client";

import { useSearchParams } from "next/navigation";

// Shows which plan the visitor picked on the home page (?plan=quarter)
// and passes it along with the sign-up form.
export function ChosenPlan({ prefix, names }: { prefix: string; names: Record<string, string> }) {
  const plan = useSearchParams().get("plan");
  const name = plan ? names[plan] : undefined;
  if (!name || !plan) return null;
  return (
    <>
      <input type="hidden" name="plan" value={plan} />
      <p className="mb-3 inline-flex items-center gap-2 self-start rounded-full border border-line bg-white/70 px-4 py-2 text-sm">
        <span className="text-mute">{prefix}</span>
        <span className="font-medium">{name}</span>
      </p>
    </>
  );
}

// Shows a notice when an email link has expired (?link=expired).
export function LinkExpiredNotice({ text }: { text: string }) {
  if (useSearchParams().get("link") !== "expired") return null;
  return (
    <p role="alert" className="mb-6 rounded-2xl border border-[#d9b38c] bg-[#f6ecdf] px-4 py-3.5 text-[0.95rem] text-[#6b4a26]">
      {text}
    </p>
  );
}
