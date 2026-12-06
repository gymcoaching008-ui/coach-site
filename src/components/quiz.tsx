"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { quizSteps, type Question } from "@/content/quiz";
import { submitQuiz } from "@/lib/quiz-actions";

type QuizText = {
  stepOf: string;
  back: string;
  next: string;
  submit: string;
  sending: string;
  required: string;
  optional: string;
  consentTitle: string;
  consentText: string;
  consentLabel: string;
  privacyLink: string;
  consentRequired: string;
  error: string;
  yes: string;
  no: string;
};

type Lang = "en" | "el";

export function Quiz({ lang, userId, t }: { lang: Lang; userId: string; t: QuizText }) {
  const storageKey = `quiz-draft:${userId}`;
  const total = quizSteps.length + 1; // + consent
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sendError, setSendError] = useState(false);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const loaded = useRef(false);

  // Restore a saved draft (this device only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const draft = JSON.parse(raw) as { answers?: Record<string, string>; step?: number };
        if (draft.answers) setAnswers(draft.answers);
        if (typeof draft.step === "number") setStep(Math.min(Math.max(draft.step, 0), total - 1));
      }
    } catch {}
    loaded.current = true;
  }, [storageKey, total]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ answers, step }));
    } catch {}
  }, [answers, step, storageKey]);

  const goTo = (n: number) => {
    setStep(n);
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  };

  const validateStep = () => {
    const next: Record<string, string> = {};
    for (const q of quizSteps[step].questions) {
      const v = (answers[q.id] ?? "").trim();
      if (!v && !q.optional) next[q.id] = t.required;
      if (v && q.type === "number") {
        const n = Number(v);
        if (!Number.isFinite(n) || (q.min !== undefined && n < q.min) || (q.max !== undefined && n > q.max)) next[q.id] = t.required;
      }
    }
    setErrors(next);
    const first = quizSteps[step].questions.find((q) => next[q.id]);
    if (first) document.querySelector<HTMLElement>(`[data-q="${first.id}"]`)?.focus();
    return !first;
  };

  const onNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < quizSteps.length) {
      if (validateStep()) goTo(step + 1);
      return;
    }
    if (!consent) {
      setErrors({ consent: t.consentRequired });
      return;
    }
    setSendError(false);
    startTransition(async () => {
      const res = await submitQuiz(lang, answers, true);
      if (res?.error) setSendError(true);
      else {
        try {
          localStorage.removeItem(storageKey);
        } catch {}
      }
    });
  };

  const isConsent = step === quizSteps.length;
  const current = isConsent ? null : quizSteps[step];
  const [before, after] = t.consentLabel.split("{privacy}");

  return (
    <form noValidate onSubmit={onNext}>
      <div className="mb-10">
        <div className="flex items-baseline justify-between text-sm text-mute">
          <span>{t.stepOf.replace("{n}", String(step + 1)).replace("{total}", String(total))}</span>
        </div>
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-paper-deep" aria-hidden="true">
          <div
            className="h-full origin-left rounded-full bg-pine transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)]"
            style={{ transform: `scaleX(${(step + 1) / total})` }}
          />
        </div>
      </div>

      <div key={step} className="quiz-step">
        <h2 ref={headingRef} tabIndex={-1} className="text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.1] font-light tracking-[-0.03em] outline-none">
          {current ? current.title[lang] : t.consentTitle}
        </h2>

        {current ? (
          <div className="mt-10 flex flex-col gap-8">
            {current.questions.map((q) => (
              <QuestionField
                key={q.id}
                q={q}
                lang={lang}
                value={answers[q.id] ?? ""}
                error={errors[q.id]}
                optionalLabel={t.optional}
                yesNo={{ yes: t.yes, no: t.no }}
                onChange={(v) => {
                  setAnswers((a) => ({ ...a, [q.id]: v }));
                  if (errors[q.id]) setErrors((e) => ({ ...e, [q.id]: "" }));
                }}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <p className="max-w-[54ch] text-mute-deep">{t.consentText}</p>
            <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white/70 p-5">
              <input
                type="checkbox"
                data-q="consent"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  setErrors({});
                }}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? "consent-error" : undefined}
                className="mt-0.5 h-5 w-5 flex-none accent-pine"
              />
              <span>
                {before}
                <Link href={`/${lang}/privacy`} target="_blank" className="underline underline-offset-4">
                  {t.privacyLink}
                </Link>
                {after}
              </span>
            </label>
            {errors.consent && <p id="consent-error" className="mt-2 text-sm text-[#a3412b]">{errors.consent}</p>}
          </div>
        )}
      </div>

      {sendError && (
        <p role="alert" className="mt-8 rounded-2xl border border-[#e3b9ae] bg-[#f8ebe7] px-4 py-3.5 text-[0.95rem] text-[#7a2e1d]">
          {t.error}
        </p>
      )}

      <div className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-8">
        {step > 0 ? (
          <button type="button" onClick={() => goTo(step - 1)} className="link min-h-11 font-medium text-mute hover:text-ink">
            {t.back}
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={pending}
          className="btn inline-flex min-h-14 items-center gap-3.5 rounded-full bg-pine px-8 font-medium text-paper disabled:cursor-wait disabled:opacity-80"
        >
          {isConsent ? (pending ? t.sending : t.submit) : t.next}
          {!pending && <span aria-hidden="true" className="ln block h-px w-4 bg-current" />}
        </button>
      </div>
    </form>
  );
}

function QuestionField({
  q,
  lang,
  value,
  error,
  optionalLabel,
  yesNo,
  onChange,
}: {
  q: Question;
  lang: Lang;
  value: string;
  error?: string;
  optionalLabel: string;
  yesNo: { yes: string; no: string };
  onChange: (v: string) => void;
}) {
  const id = useId();
  const errId = `${id}-error`;
  const border = error ? "border-[#a3412b]" : "border-line";
  const label = (
    <>
      {q.label[lang]}
      {q.optional && <span className="ml-2 text-sm font-normal text-mute">{optionalLabel}</span>}
    </>
  );
  const input =
    "block w-full rounded-2xl border bg-white/70 px-4 py-3.5 text-[1.0625rem] outline-none transition-colors focus:border-pine focus:bg-white";

  if (q.type === "radio" || q.type === "yesno") {
    const options = q.type === "yesno" ? [{ value: "yes", label: yesNo.yes }, { value: "no", label: yesNo.no }] : q.options.map((o) => ({ value: o.value, label: o.label[lang] }));
    return (
      <fieldset aria-describedby={error ? errId : undefined}>
        <legend className="mb-3 text-[1.0625rem] font-medium">{label}</legend>
        <div className="flex flex-wrap gap-2.5">
          {options.map((o, i) => {
            const checked = value === o.value;
            return (
              <label
                key={o.value}
                className={`flex min-h-12 cursor-pointer items-center rounded-full border px-5 text-[0.98rem] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pine ${
                  checked ? "border-pine bg-pine text-paper" : `${border} bg-white/70 hover:border-ink/40`
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={o.value}
                  checked={checked}
                  onChange={() => onChange(o.value)}
                  data-q={i === 0 ? q.id : undefined}
                  className="sr-only"
                />
                {o.label}
              </label>
            );
          })}
        </div>
        {error && <p id={errId} className="mt-2 text-sm text-[#a3412b]">{error}</p>}
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[1.0625rem] font-medium">{label}</label>
      {q.type === "select" ? (
        <select
          id={id}
          data-q={q.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          className={`${input} ${border} max-w-xs appearance-none`}
        >
          <option value="">—</option>
          {q.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label[lang]}</option>
          ))}
        </select>
      ) : q.type === "textarea" ? (
        <textarea
          id={id}
          data-q={q.id}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          className={`${input} ${border} resize-y`}
        />
      ) : (
        <div className="relative max-w-sm">
          <input
            id={id}
            data-q={q.id}
            type={q.type === "number" ? "number" : "text"}
            inputMode={q.type === "number" ? "numeric" : undefined}
            min={q.type === "number" ? q.min : undefined}
            max={q.type === "number" ? q.max : undefined}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errId : undefined}
            className={`${input} ${border} ${q.type === "number" && q.unit ? "pr-14" : ""}`}
          />
          {q.type === "number" && q.unit && (
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-mute">{q.unit}</span>
          )}
        </div>
      )}
      {error && <p id={errId} className="mt-2 text-sm text-[#a3412b]">{error}</p>}
    </div>
  );
}
