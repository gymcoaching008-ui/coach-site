"use client";

import { startTransition, useActionState, useId, useRef, useState, type ReactNode } from "react";
import type { FormResult } from "@/lib/auth-actions";

// A form with real fields and validation in the browser. With `action`, a
// valid submit goes to that server action and its result is shown here.
// Without it (the contact form, until email is connected) a valid submit
// shows `messages.notice`.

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
  notice?: string;
  results?: Record<string, string>; // server result key -> sentence
};

export function StubForm({
  fields,
  submit,
  pending: pendingLabel,
  messages,
  footer,
  action,
  hidden,
  inside,
}: {
  fields: Field[];
  submit: string;
  pending?: string;
  messages: Messages;
  footer?: ReactNode;
  action?: (prev: FormResult, fd: FormData) => Promise<FormResult>;
  hidden?: Record<string, string>;
  inside?: ReactNode; // extra elements rendered inside the <form>
}) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [localNotice, setLocalNotice] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [result, formAction, isPending] = useActionState<FormResult, FormData>(
    action ?? (async () => null),
    null,
  );

  const validate = (f: Field, v: string | boolean | undefined) => {
    if (f.type === "checkbox") return v ? "" : messages.mustAgree;
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) return messages.required;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return messages.invalidEmail;
    if (f.type === "password" && f.autoComplete === "new-password" && s.length < 8) return messages.shortPassword;
    return "";
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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
      setLocalNotice(false);
      return;
    }
    if (!action) {
      setLocalNotice(true);
      return;
    }
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  };

  const set = (name: string, v: string | boolean) => {
    setValues((s) => ({ ...s, [name]: v }));
    if (errors[name]) setErrors((s) => ({ ...s, [name]: "" }));
  };

  const serverError = result?.error ? messages.results?.[result.error] ?? messages.results?.generic : "";
  const serverNotice = result?.notice ? messages.results?.[result.notice] : "";
  const done = Boolean(serverNotice);

  const input =
    "block w-full rounded-2xl border bg-white/70 px-4 py-3.5 text-[1.0625rem] outline-none transition-colors placeholder:text-mute/60 focus:border-pine focus:bg-white disabled:opacity-60";

  if (done) {
    return (
      <div role="status" className="rounded-3xl border border-line bg-white/70 p-7">
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" className="text-pine">
          <circle cx="14" cy="14" r="13" fill="currentColor" />
          <path d="M8.5 14.5l3.6 3.6L19.5 10.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="mt-4 text-lg">{serverNotice}</p>
        {footer}
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {inside}

      {fields.map((f) => {
        const id = `${formId}-${f.name}`;
        const err = errors[f.name];
        const errId = `${id}-error`;
        const border = err ? "border-danger" : "border-line";

        if (f.type === "checkbox") {
          return (
            <div key={f.name}>
              <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[0.95rem] text-mute-deep">
                <input
                  id={id}
                  name={f.name}
                  type="checkbox"
                  checked={Boolean(values[f.name])}
                  onChange={(e) => set(f.name, e.target.checked)}
                  aria-invalid={Boolean(err)}
                  aria-describedby={err ? errId : undefined}
                  className="mt-0.5 h-5 w-5 flex-none accent-pine"
                />
                <span>{f.label}</span>
              </label>
              {err && <p id={errId} className="mt-1.5 text-sm text-danger">{err}</p>}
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
                  aria-controls={id}
                  aria-pressed={reveal}
                  className="-my-3 -mr-2 inline-flex min-h-11 items-center px-2 text-sm text-mute underline-offset-4 hover:text-ink hover:underline"
                >
                  {reveal ? messages.hidePassword : messages.showPassword}
                </button>
              )}
            </div>
            {f.type === "textarea" ? (
              <textarea
                id={id}
                name={f.name}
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
                name={f.name}
                type={f.type === "password" && reveal ? "text" : f.type}
                autoComplete={"autoComplete" in f ? f.autoComplete : undefined}
                value={(values[f.name] as string) ?? ""}
                onChange={(e) => set(f.name, e.target.value)}
                disabled={isPending}
                aria-invalid={Boolean(err)}
                aria-describedby={[err && errId, f.type === "password" && f.hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
                className={`${input} ${border}`}
              />
            )}
            {f.type === "password" && f.hint && !err && (
              <p id={`${id}-hint`} className="mt-1.5 text-sm text-mute">{f.hint}</p>
            )}
            {err && <p id={errId} className="mt-1.5 text-sm text-danger">{err}</p>}
          </div>
        );
      })}

      {serverError && (
        <p role="alert" className="rounded-2xl border border-danger-line bg-danger-soft px-4 py-3.5 text-[0.95rem] text-danger-deep">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn mt-2 inline-flex min-h-14 items-center justify-center gap-3.5 rounded-full bg-pine px-7 font-medium text-paper disabled:cursor-wait disabled:opacity-80"
      >
        {isPending && pendingLabel ? pendingLabel : submit}
      </button>

      <p role="status" aria-live="polite" className={localNotice ? "rounded-2xl bg-paper-deep px-4 py-3.5 text-[0.95rem] text-mute-deep" : "sr-only"}>
        {localNotice ? messages.notice : ""}
      </p>

      {footer}
    </form>
  );
}
