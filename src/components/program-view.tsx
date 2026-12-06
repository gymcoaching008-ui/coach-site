import type { Dictionary } from "@/app/[lang]/dictionaries";
import { hasNutrition, hasSupplements, hasTargets, hasTraining, type Exercise, type Program } from "@/content/program";

// Read-only program, used on the athlete's home page and as the coach's preview.

function dose(ex: Exercise) {
  if (ex.sets && ex.reps) return `${ex.sets} × ${ex.reps}`;
  return ex.sets || ex.reps;
}

export function ProgramView({ d, program }: { d: Dictionary; program: Program }) {
  const v = d.programView;
  const card = "rounded-3xl border border-line bg-white/70 p-6 md:p-8";
  return (
    <div className="flex flex-col gap-5">
      {hasTraining(program) && (
        <section className={card}>
          <h2 className="text-xl font-medium">{d.app.training}</h2>
          <div className="mt-6 flex flex-col gap-8">
            {program.training.days.map((day, i) => (
              <article key={i}>
                <h3 className="flex items-baseline gap-3 text-lg">
                  <span className="text-sm text-mute tabular-nums">{v.day.replace("{n}", String(i + 1))}</span>
                  <span className="font-medium">{day.title}</span>
                </h3>
                <ol className="mt-3 divide-y divide-line border-y border-line">
                  {day.exercises.map((ex, j) => (
                    <li key={j} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[1fr_auto]">
                      <div>
                        <p className="font-medium">{ex.name}</p>
                        {(ex.tempo || ex.rpe) && (
                          <p className="mt-1 flex flex-wrap gap-2 text-sm text-mute">
                            {ex.tempo && <span className="rounded-full bg-paper-deep px-2.5 py-0.5">{v.tempo} {ex.tempo}</span>}
                            {ex.rpe && <span className="rounded-full bg-paper-deep px-2.5 py-0.5">{v.rpe} {ex.rpe}</span>}
                          </p>
                        )}
                        {ex.progression && <p className="mt-1.5 text-sm text-mute-deep">{v.progression}: {ex.progression}</p>}
                        {ex.notes && <p className="mt-1.5 text-sm text-mute-deep whitespace-pre-line">{ex.notes}</p>}
                        {ex.video && (
                          <a href={ex.video} target="_blank" rel="noopener noreferrer" className="link mt-1.5 inline-block text-sm text-pine">{v.watch}</a>
                        )}
                      </div>
                      <div className="text-[1.0625rem] tabular-nums sm:text-right">
                        <span>{dose(ex)}</span>
                        {ex.rest && <span className="block text-sm text-mute">{v.rest} {ex.rest}</span>}
                      </div>
                    </li>
                  ))}
                </ol>
                {day.notes && <p className="mt-3 text-mute-deep whitespace-pre-line">{day.notes}</p>}
              </article>
            ))}
          </div>
          {program.training.text && <p className="mt-6 text-[1.0625rem] leading-relaxed whitespace-pre-line">{program.training.text}</p>}
        </section>
      )}

      {hasNutrition(program) && (
        <section className={card}>
          <h2 className="text-xl font-medium">{d.app.nutrition}</h2>
          {hasTargets(program) && (
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
              {(["kcal", "protein", "carbs", "fat"] as const).map((k) => (
                <div key={k} className="bg-paper px-4 py-3.5">
                  <dt className="text-sm text-mute">{v[k]}</dt>
                  <dd className="mt-0.5 text-2xl font-light tabular-nums">
                    {program.nutrition.targets[k] || "—"}
                    {k !== "kcal" && program.nutrition.targets[k] && <span className="ml-0.5 text-base text-mute">g</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {program.nutrition.meals.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {program.nutrition.meals.map((m, i) => (
                <article key={i}>
                  <h3 className="font-medium">{m.name}</h3>
                  <p className="mt-1.5 text-mute-deep whitespace-pre-line">{m.items}</p>
                </article>
              ))}
            </div>
          )}
          {program.nutrition.text && <p className="mt-6 text-[1.0625rem] leading-relaxed whitespace-pre-line">{program.nutrition.text}</p>}
        </section>
      )}

      {hasSupplements(program) && (
        <section className={card}>
          <h2 className="text-xl font-medium">{d.app.supplements}</h2>
          {program.supplements.items.length > 0 && (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {program.supplements.items.map((s, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <span className="font-medium">{s.name}{s.dose && <span className="ml-2 font-normal text-mute tabular-nums">{s.dose}</span>}</span>
                  {s.timing && <span className="text-mute-deep">{s.timing}</span>}
                </li>
              ))}
            </ul>
          )}
          {program.supplements.text && <p className="mt-5 text-[1.0625rem] leading-relaxed whitespace-pre-line">{program.supplements.text}</p>}
        </section>
      )}
    </div>
  );
}
