"use client";

import { useId, useState, type ReactNode } from "react";

// A form with real fields and validation. Until the database and email are
// connected (phase 3), a valid submit shows a notice instead of sending.

export type Field =
  | { name: string; type: "text" | "email"; label: string; autoComplete?: string }
  | { name: string; type: "password"; label: string; hint?: string; autoComplete?: string }
  | { name: string; type: "textarea"; label: string }
  | { name: string; type: "checkbox"; label: ReactNode };

type Messages = {
  required: string;
  invalidEmail: string;
  shortPassword: string;
  mustAgree: string;
  showPassword?: string;
  hidePassword?: string;
  notice: string;
};

export function StubForm({
  fields,
  submit,
  messages,
  footer,
}: {
  fields: Field[];
  submit: string;
  messages: Messages;
  footer?: ReactNode;
}) {
  const formId = useId();
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(false);
  const [reveal, setReveal] = useState(false);

  const validate = (f: Field, v: string | boolean | undefined) => {
    if (f.type === "checkbox") return v ? "" : messages.mustAgree;
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) return messages.required;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return messages.invalidEmail;
    if (f.type === "password" && s.length < 8) return messages.shortPassword;
    return "";
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    for (const f of fields) {
      const err = validate(f, values[f.name]);
      if (err) next[f.name] = err;
    }
    setErrors(next);
    const first = fields.find((f) => next[f.name]);
    if (first) {
      document.getElementById(`${formId}-${first.name}`)?.focus();
      setShown(false);
      return;
    }
    setShown(true);
  };

  const set = (name: string, v: string | boolean) => {
    setValues((s) => ({ ...s, [name]: v }));
    if (errors[name]) setErrors((s) => ({ ...s, [name]: "" }));
  };

  const input =
    "block w-full rounded-2xl border bg-white/70 px-4 py-3.5 text-[1.0625rem] outline-none transition-colors placeholder:text-mute/60 focus:border-pine focus:bg-white";

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {fields.map((f) => {
        const id = `${formId}-${f.name}`;
        const err = errors[f.name];
        const errId = `${id}-error`;
        const border = err ? "border-[#a3412b]" : "border-line";

        if (f.type === "checkbox") {
          return (
            <div key={f.name}>
              <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[0.95rem] text-mute-deep">
                <input
                  id={id}
                  type="checkbox"
                  checked={Boolean(values[f.name])}
                  onChange={(e) => set(f.name, e.target.checked)}
                  aria-invalid={Boolean(err)}
                  aria-describedby={err ? errId : undefined}
                  className="mt-0.5 h-5 w-5 flex-none accent-pine"
                />
                <span>{f.label}</span>
              </label>
              {err && <p id={errId} className="mt-1.5 text-sm text-[#a3412b]">{err}</p>}
            </div>
          );
        }

        return (
          <div key={f.name}>
            <div className="mb-2 flex items-baseline justify-between">
              <label htmlFor={id} className="text-[0.95rem] font-medium">{f.label}</label>
              {f.type === "password" && (
                <button
                  type="button"
                  onClick={() => setReveal((r) => !r)}
                  className="text-sm text-mute underline-offset-4 hover:text-ink hover:underline"
                >
                  {reveal ? messages.hidePassword : messages.showPassword}
                </button>
              )}
            </div>
            {f.type === "textarea" ? (
              <textarea
                id={id}
                rows={6}
                value={(values[f.name] as string) ?? ""}
                onChange={(e) => set(f.name, e.target.value)}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? errId : undefined}
                className={`${input} ${border} resize-y`}
              />
            ) : (
              <input
                id={id}
                type={f.type === "password" && reveal ? "text" : f.type}
                autoComplete={"autoComplete" in f ? f.autoComplete : undefined}
                value={(values[f.name] as string) ?? ""}
                onChange={(e) => set(f.name, e.target.value)}
                aria-invalid={Boolean(err)}
                aria-describedby={[err && errId, f.type === "password" && f.hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
                className={`${input} ${border}`}
              />
            )}
            {f.type === "password" && f.hint && !err && (
              <p id={`${id}-hint`} className="mt-1.5 text-sm text-mute">{f.hint}</p>
            )}
            {err && <p id={errId} className="mt-1.5 text-sm text-[#a3412b]">{err}</p>}
          </div>
        );
      })}

      <button
        type="submit"
        className="btn mt-2 inline-flex min-h-14 items-center justify-center gap-3.5 rounded-full bg-pine px-7 font-medium text-paper"
      >
        {submit}
      </button>

      <p role="status" aria-live="polite" className={shown ? "rounded-2xl bg-paper-deep px-4 py-3.5 text-[0.95rem] text-mute-deep" : "sr-only"}>
        {shown ? messages.notice : ""}
      </p>

      {footer}
    </form>
  );
}
