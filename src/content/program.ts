// One shape for a program, shared by the coach's builder, the athlete's page and the PDF.
// Stored in the programs table's three jsonb columns. `text` is the free-text notes field
// (older programs were text only, so they keep working).

export type Exercise = {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  tempo: string;
  rpe: string;
  progression: string;
  notes: string;
  video: string;
};
export type Day = { title: string; notes: string; exercises: Exercise[] };
export type Meal = { name: string; items: string };
export type Supplement = { name: string; dose: string; timing: string };
export type Targets = { kcal: string; protein: string; carbs: string; fat: string };

export type Training = { text: string; days: Day[] };
export type Nutrition = { text: string; targets: Targets; meals: Meal[] };
export type Supplements = { text: string; items: Supplement[] };
export type Program = { training: Training; nutrition: Nutrition; supplements: Supplements };

export const emptyExercise = (): Exercise => ({ name: "", sets: "", reps: "", rest: "", tempo: "", rpe: "", progression: "", notes: "", video: "" });
export const emptyDay = (): Day => ({ title: "", notes: "", exercises: [emptyExercise()] });
export const emptyTargets = (): Targets => ({ kcal: "", protein: "", carbs: "", fat: "" });

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const num = (v: unknown) => str(v, 6).replace(/[^\d]/g, "").slice(0, 5);
const arr = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []);
const url = (v: unknown) => {
  const s = str(v, 500);
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
};

/** Reads whatever is stored (or sent from the builder) into a clean, size-limited Program. */
export function toProgram(raw: { training?: unknown; nutrition?: unknown; supplements?: unknown } | null | undefined): Program {
  const t = (raw?.training ?? {}) as Record<string, unknown>;
  const n = (raw?.nutrition ?? {}) as Record<string, unknown>;
  const s = (raw?.supplements ?? {}) as Record<string, unknown>;
  const tg = (n.targets ?? {}) as Record<string, unknown>;
  return {
    training: {
      text: str(t.text, 20000),
      days: arr(t.days, 14).map((d) => {
        const day = (d ?? {}) as Record<string, unknown>;
        return {
          title: str(day.title, 80),
          notes: str(day.notes, 2000),
          exercises: arr(day.exercises, 30).map((e) => {
            const x = (e ?? {}) as Record<string, unknown>;
            return {
              name: str(x.name, 120),
              sets: str(x.sets, 20),
              reps: str(x.reps, 30),
              rest: str(x.rest, 30),
              tempo: str(x.tempo, 20),
              rpe: str(x.rpe, 20),
              progression: str(x.progression, 300),
              notes: str(x.notes, 600),
              video: url(x.video),
            };
          }),
        };
      }),
    },
    nutrition: {
      text: str(n.text, 20000),
      targets: { kcal: num(tg.kcal), protein: num(tg.protein), carbs: num(tg.carbs), fat: num(tg.fat) },
      meals: arr(n.meals, 12).map((m) => {
        const x = (m ?? {}) as Record<string, unknown>;
        return { name: str(x.name, 80), items: str(x.items, 1500) };
      }),
    },
    supplements: {
      text: str(s.text, 20000),
      items: arr(s.items, 20).map((m) => {
        const x = (m ?? {}) as Record<string, unknown>;
        return { name: str(x.name, 80), dose: str(x.dose, 60), timing: str(x.timing, 80) };
      }),
    },
  };
}

/** Drops rows the coach left empty so the athlete never sees blank cards. */
export function pruneProgram(p: Program): Program {
  const days = p.training.days
    .map((d) => ({ ...d, exercises: d.exercises.filter((e) => e.name) }))
    .filter((d) => d.title || d.notes || d.exercises.length);
  return {
    training: { ...p.training, days },
    nutrition: { ...p.nutrition, meals: p.nutrition.meals.filter((m) => m.name || m.items) },
    supplements: { ...p.supplements, items: p.supplements.items.filter((i) => i.name) },
  };
}

export const hasTraining = (p: Program) => Boolean(p.training.text || p.training.days.length);
export const hasTargets = (p: Program) => Object.values(p.nutrition.targets).some(Boolean);
export const hasNutrition = (p: Program) => Boolean(p.nutrition.text || p.nutrition.meals.length || hasTargets(p));
export const hasSupplements = (p: Program) => Boolean(p.supplements.text || p.supplements.items.length);
export const isEmptyProgram = (p: Program) => !hasTraining(p) && !hasNutrition(p) && !hasSupplements(p);
