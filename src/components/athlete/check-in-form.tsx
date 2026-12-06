"use client";

import { useId, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { createCheckIn } from "@/lib/athlete-actions";

type T = {
  date: string; weight: string; measurementsToggle: string; measurementsHint: string;
  measurements: Record<"waist" | "chest" | "hips" | "arm" | "thigh", string>;
  notes: string; notesHint: string; photos: string; photosHint: string;
  slots: Record<"front" | "side" | "back", string>; addPhoto: string; removePhoto: string; preparing: string;
  submit: string; sending: string; sent: string; needSomething: string; error: string; photoError: string;
};

type Slot = "front" | "side" | "back";
type Photo = { preview: string; path?: string; busy: boolean; failed?: boolean };

// Shrinks a photo in the browser before upload: long edge 1600px, JPEG.
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.82));
}

export function CheckInForm({ userId, today, t }: { userId: string; today: string; t: T }) {
  const id = useId();
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState("");
  const [showMeasures, setShowMeasures] = useState(false);
  const [measures, setMeasures] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<Partial<Record<Slot, Photo>>>({});
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const pick = async (slot: Slot, file: File | undefined) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPhotos((p) => ({ ...p, [slot]: { preview, busy: true } }));
    try {
      const blob = await compress(file);
      const path = `${userId}/${date}-${slot}-${crypto.randomUUID().slice(0, 8)}.jpg`;
      const { error } = await createClient().storage.from("check-in-photos").upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      setPhotos((p) => ({ ...p, [slot]: { preview, path, busy: false } }));
    } catch {
      setPhotos((p) => ({ ...p, [slot]: { preview, busy: false, failed: true } }));
      setMessage({ kind: "error", text: t.photoError });
    }
  };

  const remove = async (slot: Slot) => {
    const ph = photos[slot];
    setPhotos((p) => ({ ...p, [slot]: undefined }));
    if (ph?.path) await createClient().storage.from("check-in-photos").remove([ph.path]);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const paths = (Object.values(photos).filter(Boolean) as Photo[]).filter((p) => p.path).map((p) => p.path!);
    const hasMeasure = Object.values(measures).some((v) => v.trim());
    if (!weight.trim() && !notes.trim() && !paths.length && !hasMeasure) {
      setMessage({ kind: "error", text: t.needSomething });
      return;
    }
    setMessage(null);
    startTransition(async () => {
      const res = await createCheckIn({ checked_on: date, weight, measurements: measures, notes, photo_paths: paths });
      if (res.ok) {
        setWeight(""); setMeasures({}); setNotes(""); setPhotos({}); setShowMeasures(false);
        setMessage({ kind: "ok", text: t.sent });
      } else {
        setMessage({ kind: "error", text: t.error });
      }
    });
  };

  const busy = pending || Object.values(photos).some((p) => p?.busy);
  const input = "block w-full rounded-2xl border border-line bg-white/80 px-4 py-3.5 text-[1.0625rem] outline-none transition-colors focus:border-pine focus:bg-white";

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-date`} className="mb-2 block font-medium">{t.date}</label>
          <input id={`${id}-date`} type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor={`${id}-w`} className="mb-2 block font-medium">{t.weight}</label>
          <div className="relative">
            <input id={`${id}-w`} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="0,0" className={`${input} pr-12 tabular-nums`} />
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-mute">kg</span>
          </div>
        </div>
      </div>

      <div>
        <button type="button" aria-expanded={showMeasures} onClick={() => setShowMeasures((s) => !s)} className="link min-h-11 font-medium text-pine">
          {showMeasures ? "−" : "+"} {t.measurementsToggle}
        </button>
        {showMeasures && (
          <div className="quiz-step mt-3">
            <p className="text-sm text-mute">{t.measurementsHint}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {(Object.keys(t.measurements) as (keyof T["measurements"])[]).map((k) => (
                <div key={k}>
                  <label htmlFor={`${id}-${k}`} className="mb-1.5 block text-sm font-medium">{t.measurements[k]}</label>
                  <div className="relative">
                    <input id={`${id}-${k}`} inputMode="decimal" value={measures[k] ?? ""} onChange={(e) => setMeasures((m) => ({ ...m, [k]: e.target.value }))} className={`${input} pr-10 tabular-nums`} />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-mute">cm</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-n`} className="mb-1 block font-medium">{t.notes}</label>
        <p id={`${id}-nh`} className="mb-2 text-sm text-mute">{t.notesHint}</p>
        <textarea id={`${id}-n`} aria-describedby={`${id}-nh`} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${input} resize-y`} />
      </div>

      <fieldset>
        <legend className="font-medium">{t.photos}</legend>
        <p className="mt-1 text-sm text-mute">{t.photosHint}</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {(Object.keys(t.slots) as Slot[]).map((slot) => {
            const ph = photos[slot];
            return (
              <div key={slot} className="flex flex-col gap-2">
                {ph ? (
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-paper-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.preview} alt={t.slots[slot]} className={`h-full w-full object-cover transition-opacity ${ph.busy ? "opacity-50" : ""} ${ph.failed ? "opacity-40 grayscale" : ""}`} />
                    {ph.busy && <span className="absolute inset-x-0 bottom-2 text-center text-xs">{t.preparing}</span>}
                    <button type="button" onClick={() => remove(slot)} className="absolute top-2 right-2 rounded-full bg-paper/90 px-2.5 py-1 text-xs hover:bg-paper">
                      {t.removePhoto}
                    </button>
                  </div>
                ) : (
                  <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/25 bg-white/50 text-center text-sm text-mute transition-colors hover:border-pine hover:text-pine has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine">
                    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 5v12M5 11h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
                    <span>{t.addPhoto}</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(slot, e.target.files?.[0])} />
                  </label>
                )}
                <span className="text-center text-sm text-mute-deep">{t.slots[slot]}</span>
              </div>
            );
          })}
        </div>
      </fieldset>

      {message && (
        <p role={message.kind === "error" ? "alert" : "status"} className={`rounded-2xl px-4 py-3.5 text-[0.95rem] ${message.kind === "ok" ? "bg-[#e3eee6] text-pine" : "border border-[#e3b9ae] bg-[#f8ebe7] text-[#7a2e1d]"}`}>
          {message.text}
        </p>
      )}

      <div>
        <button type="submit" disabled={busy} className="btn inline-flex min-h-14 items-center gap-3.5 rounded-full bg-pine px-8 font-medium text-paper disabled:cursor-wait disabled:opacity-70">
          {pending ? t.sending : t.submit}
          {!pending && <span aria-hidden="true" className="ln block h-px w-4 bg-current" />}
        </button>
      </div>
    </form>
  );
}
