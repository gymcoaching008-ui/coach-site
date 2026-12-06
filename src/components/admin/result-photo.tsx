"use client";

import { useId, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/compress-image";

type T = { upload: string; replace: string; removePhoto: string; uploading: string; uploadFailed: string };

// Uploads a results photo to the public "site-media" folder and keeps its path
// in a hidden field, so the surrounding form saves it with the rest.
export function ResultPhoto({ name, label, initialPath, publicBase, t }: { name: string; label: string; initialPath: string | null; publicBase: string; t: T }) {
  const id = useId();
  const [path, setPath] = useState(initialPath ?? "");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setFailed(false);
    try {
      const blob = await compressImage(file);
      const next = `results/${crypto.randomUUID()}.jpg`;
      const { error } = await createClient().storage.from("site-media").upload(next, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      setPath(next);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={path} />
      <div className="relative aspect-[4/5] w-full max-w-[11rem] overflow-hidden rounded-2xl border border-line bg-paper-deep">
        {path && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${publicBase}/${path}`} alt={label} className="h-full w-full object-cover" />
        )}
        {busy && <span className="absolute inset-0 grid place-items-center bg-paper/70 text-sm">{t.uploading}</span>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-sm">
        <label htmlFor={id} className="cursor-pointer rounded-full border border-line px-3 py-1.5 transition-colors hover:border-pine hover:text-pine">
          {path ? t.replace : t.upload}
        </label>
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        {path && (
          <button type="button" className="rounded-full px-3 py-1.5 text-mute hover:text-ink" onClick={() => setPath("")}>{t.removePhoto}</button>
        )}
      </div>
      {failed && <p role="alert" className="mt-2 text-sm text-danger-deep">{t.uploadFailed}</p>}
    </div>
  );
}
