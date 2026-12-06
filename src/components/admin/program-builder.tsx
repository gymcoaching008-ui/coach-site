"use client";

import { useState } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { saveProgram } from "@/lib/admin-actions";
import { SaveButton } from "@/components/admin/save-button";
import { field, label } from "@/components/admin/ui";
import { emptyDay, emptyExercise, type Day, type Exercise, type Program } from "@/content/program";

type B = Dictionary["builder"];

const small = "rounded-full px-3 py-1.5 text-sm text-mute-deep transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-30";
const addBtn = "min-h-11 self-start rounded-full border border-dashed border-line px-5 text-[0.95rem] text-mute-deep transition-colors hover:border-pine hover:text-pine";

function move<T>(list: T[], i: number, by: number) {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = list.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function ProgramBuilder({ b, saved, userId, initial, published }: { b: B; saved: string; userId: string; initial: Program; published: boolean }) {
  const [p, setP] = useState<Program>(() => ({
    ...initial,
    training: { ...initial.training, days: initial.training.days.length ? initial.training.days : [emptyDay()] },
  }));
  const days = p.training.days;
  const setDays = (d: Day[]) => setP({ ...p, training: { ...p.training, days: d } });
  const setDay = (i: number, patch: Partial<Day>) => setDays(days.map((d, k) => (k === i ? { ...d, ...patch } : d)));
  const setEx = (i: number, j: number, patch: Partial<Exercise>) =>
    setDay(i, { exercises: days[i].exercises.map((e, k) => (k === j ? { ...e, ...patch } : e)) });

  return (
    <form action={saveProgram} className="flex flex-col gap-10">
      <input type="hidden" name="user_id" value={userId} />
      <input type="hidden" name="program" value={JSON.stringify(p)} />
      <p className="max-w-[64ch] text-mute">{b.hint}</p>

      {/* Training */}
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-light tracking-[-0.02em]">{b.trainingTitle}</h2>
        {days.map((day, i) => (
          <fieldset key={i} className="rounded-3xl border border-line bg-white/60 p-5 md:p-6">
            <legend className="sr-only">{`${b.day} ${i + 1}`}</legend>
            <div className="flex flex-wrap items-end gap-3">
              <span className="mb-2.5 grid h-8 w-8 place-items-center rounded-full bg-pine text-sm text-paper tabular-nums" aria-hidden="true">{i + 1}</span>
              <div className="min-w-[14rem] flex-1">
                <label className={label} htmlFor={`d${i}`}>{b.dayTitle}</label>
                <input id={`d${i}`} className={field} value={day.title} placeholder={b.dayTitlePh} onChange={(e) => setDay(i, { title: e.target.value })} />
              </div>
              <div className="mb-1 flex gap-1">
                <button type="button" className={small} onClick={() => setDays(move(days, i, -1))} disabled={i === 0} aria-label={`${b.moveUp}: ${b.day} ${i + 1}`}>↑</button>
                <button type="button" className={small} onClick={() => setDays(move(days, i, 1))} disabled={i === days.length - 1} aria-label={`${b.moveDown}: ${b.day} ${i + 1}`}>↓</button>
                <button type="button" className={small} onClick={() => setDays(days.length > 1 ? days.filter((_, k) => k !== i) : [emptyDay()])}>{b.removeDay}</button>
              </div>
            </div>

            <ol className="mt-5 flex flex-col gap-3">
              {day.exercises.map((ex, j) => (
                <ExerciseRow
                  key={j}
                  b={b}
                  id={`${i}-${j}`}
                  ex={ex}
                  first={j === 0}
                  last={j === day.exercises.length - 1}
                  onChange={(patch) => setEx(i, j, patch)}
                  onMove={(by) => setDay(i, { exercises: move(day.exercises, j, by) })}
                  onRemove={() => setDay(i, { exercises: day.exercises.length > 1 ? day.exercises.filter((_, k) => k !== j) : [emptyExercise()] })}
                />
              ))}
            </ol>
            <div className="mt-4 flex flex-col gap-4">
              <button type="button" className={addBtn} onClick={() => setDay(i, { exercises: [...day.exercises, emptyExercise()] })}>{b.addExercise}</button>
              <div>
                <label className={label} htmlFor={`dn${i}`}>{b.dayNotes}</label>
                <textarea id={`dn${i}`} rows={2} className={`${field} resize-y`} value={day.notes} onChange={(e) => setDay(i, { notes: e.target.value })} />
              </div>
            </div>
          </fieldset>
        ))}
        <button type="button" className={addBtn} onClick={() => setDays([...days, emptyDay()])}>{b.addDay}</button>
        <div>
          <label className={label} htmlFor="tt">{b.trainingText}</label>
          <textarea id="tt" rows={4} className={`${field} resize-y leading-relaxed`} value={p.training.text} onChange={(e) => setP({ ...p, training: { ...p.training, text: e.target.value } })} />
        </div>
      </section>

      {/* Nutrition */}
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-light tracking-[-0.02em]">{b.nutritionTitle}</h2>
        <fieldset className="rounded-3xl border border-line bg-white/60 p-5 md:p-6">
          <legend className="float-left mb-3 text-base font-medium">{b.targets}</legend>
          <div className="clear-both grid grid-cols-2 gap-3 md:grid-cols-4">
            {(["kcal", "protein", "carbs", "fat"] as const).map((k) => (
              <div key={k}>
                <label className={label} htmlFor={`t-${k}`}>{b[k]}</label>
                <input
                  id={`t-${k}`}
                  inputMode="numeric"
                  className={`${field} tabular-nums`}
                  value={p.nutrition.targets[k]}
                  onChange={(e) => setP({ ...p, nutrition: { ...p.nutrition, targets: { ...p.nutrition.targets, [k]: e.target.value.replace(/[^\d]/g, "").slice(0, 5) } } })}
                />
              </div>
            ))}
          </div>
        </fieldset>
        {p.nutrition.meals.map((m, i) => (
          <div key={i} className="grid gap-3 rounded-3xl border border-line bg-white/60 p-5 md:grid-cols-[14rem_1fr_auto] md:p-6">
            <div>
              <label className={label} htmlFor={`m${i}`}>{b.meal}</label>
              <input id={`m${i}`} className={field} placeholder={b.mealPh} value={m.name} onChange={(e) => setP({ ...p, nutrition: { ...p.nutrition, meals: p.nutrition.meals.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) } })} />
            </div>
            <div>
              <label className={label} htmlFor={`mi${i}`}>{b.mealItems}</label>
              <textarea id={`mi${i}`} rows={3} className={`${field} resize-y`} placeholder={b.mealItemsPh} value={m.items} onChange={(e) => setP({ ...p, nutrition: { ...p.nutrition, meals: p.nutrition.meals.map((x, k) => (k === i ? { ...x, items: e.target.value } : x)) } })} />
            </div>
            <div className="flex items-start gap-1 md:pt-7">
              <button type="button" className={small} onClick={() => setP({ ...p, nutrition: { ...p.nutrition, meals: move(p.nutrition.meals, i, -1) } })} disabled={i === 0} aria-label={b.moveUp}>↑</button>
              <button type="button" className={small} onClick={() => setP({ ...p, nutrition: { ...p.nutrition, meals: move(p.nutrition.meals, i, 1) } })} disabled={i === p.nutrition.meals.length - 1} aria-label={b.moveDown}>↓</button>
              <button type="button" className={small} onClick={() => setP({ ...p, nutrition: { ...p.nutrition, meals: p.nutrition.meals.filter((_, k) => k !== i) } })}>{b.remove}</button>
            </div>
          </div>
        ))}
        <button type="button" className={addBtn} onClick={() => setP({ ...p, nutrition: { ...p.nutrition, meals: [...p.nutrition.meals, { name: "", items: "" }] } })}>{b.addMeal}</button>
        <div>
          <label className={label} htmlFor="nt">{b.nutritionText}</label>
          <textarea id="nt" rows={4} className={`${field} resize-y leading-relaxed`} value={p.nutrition.text} onChange={(e) => setP({ ...p, nutrition: { ...p.nutrition, text: e.target.value } })} />
        </div>
      </section>

      {/* Supplements */}
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-light tracking-[-0.02em]">{b.supplementsTitle}</h2>
        {p.supplements.items.map((s, i) => (
          <div key={i} className="grid gap-3 rounded-3xl border border-line bg-white/60 p-5 sm:grid-cols-[1fr_9rem_1fr_auto] md:p-6">
            {(["name", "dose", "timing"] as const).map((k) => (
              <div key={k}>
                <label className={label} htmlFor={`s${i}${k}`}>{k === "name" ? b.supplement : b[k]}</label>
                <input
                  id={`s${i}${k}`}
                  className={field}
                  placeholder={k === "timing" ? b.timingPh : undefined}
                  value={s[k]}
                  onChange={(e) => setP({ ...p, supplements: { ...p.supplements, items: p.supplements.items.map((x, n) => (n === i ? { ...x, [k]: e.target.value } : x)) } })}
                />
              </div>
            ))}
            <div className="flex items-end pb-1">
              <button type="button" className={small} onClick={() => setP({ ...p, supplements: { ...p.supplements, items: p.supplements.items.filter((_, n) => n !== i) } })}>{b.remove}</button>
            </div>
          </div>
        ))}
        <button type="button" className={addBtn} onClick={() => setP({ ...p, supplements: { ...p.supplements, items: [...p.supplements.items, { name: "", dose: "", timing: "" }] } })}>{b.addSupplement}</button>
        <div>
          <label className={label} htmlFor="st">{b.supplementsText}</label>
          <textarea id="st" rows={3} className={`${field} resize-y leading-relaxed`} value={p.supplements.text} onChange={(e) => setP({ ...p, supplements: { ...p.supplements, text: e.target.value } })} />
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-5 rounded-full border border-line bg-paper/95 px-5 py-3 shadow-[0_8px_30px_-12px_rgba(31,36,32,0.25)] backdrop-blur">
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" name="published" defaultChecked={published} className="h-5 w-5 accent-pine" />
          {b.published}
        </label>
        <SaveButton saved={saved} label={b.save} className="ml-auto" />
      </div>
    </form>
  );
}

function ExerciseRow({
  b, id, ex, first, last, onChange, onMove, onRemove,
}: {
  b: B; id: string; ex: Exercise; first: boolean; last: boolean;
  onChange: (p: Partial<Exercise>) => void; onMove: (by: number) => void; onRemove: () => void;
}) {
  const hasExtra = Boolean(ex.tempo || ex.rpe || ex.progression || ex.notes || ex.video);
  const [open, setOpen] = useState(hasExtra);
  const input = (k: keyof Exercise, text: string, ph?: string, extra = "") => (
    <div className={extra}>
      <label className={label} htmlFor={`${k}${id}`}>{text}</label>
      <input id={`${k}${id}`} className={field} placeholder={ph} value={ex[k]} onChange={(e) => onChange({ [k]: e.target.value })} />
    </div>
  );
  return (
    <li className="rounded-2xl border border-line bg-paper/70 p-4">
      <div className="grid grid-cols-3 gap-3 md:grid-cols-[1fr_5rem_7rem_6rem]">
        {input("name", b.exercise, b.exercisePh, "col-span-3 md:col-span-1")}
        {input("sets", b.sets, "3")}
        {input("reps", b.reps, "8–10")}
        {input("rest", b.rest, b.restPh)}
      </div>
      {open && (
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-[7rem_6rem_1fr]">
          {input("tempo", b.tempo, b.tempoPh)}
          {input("rpe", b.rpe, b.rpePh)}
          {input("progression", b.progression, b.progressionPh, "col-span-2 md:col-span-1")}
          {input("notes", b.notes, undefined, "col-span-2 md:col-span-2")}
          {input("video", b.video, b.videoPh, "col-span-2 md:col-span-1")}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1">
        <button type="button" className={small} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? b.less : b.more}</button>
        <span className="ml-auto" />
        <button type="button" className={small} onClick={() => onMove(-1)} disabled={first} aria-label={b.moveUp}>↑</button>
        <button type="button" className={small} onClick={() => onMove(1)} disabled={last} aria-label={b.moveDown}>↓</button>
        <button type="button" className={small} onClick={onRemove}>{b.remove}</button>
      </div>
    </li>
  );
}
