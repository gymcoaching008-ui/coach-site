// The questionnaire. Edit questions here: the quiz screens, the waiting page
// and (later) the coach's dashboard all read this file. Answers are stored
// by question id, so renaming an id loses older answers for that question.

type T = { en: string; el: string };

export type Question =
  | { id: string; type: "text" | "number" | "textarea"; label: T; optional?: boolean; unit?: string; min?: number; max?: number }
  | { id: string; type: "select" | "radio"; label: T; options: { value: string; label: T }[]; optional?: boolean }
  | { id: string; type: "yesno"; label: T; optional?: boolean };

export type Step = { id: string; title: T; questions: Question[] };

const opt = (value: string, en: string, el: string) => ({ value, label: { en, el } });

export const quizSteps: Step[] = [
  {
    id: "about",
    title: { en: "About you", el: "Για σένα" },
    questions: [
      { id: "age", type: "number", label: { en: "Age", el: "Ηλικία" }, min: 14, max: 99 },
      {
        id: "sex",
        type: "radio",
        label: { en: "Sex", el: "Φύλο" },
        options: [opt("female", "Female", "Γυναίκα"), opt("male", "Male", "Άνδρας"), opt("other", "Prefer not to say", "Προτιμώ να μην πω")],
      },
      { id: "height", type: "number", label: { en: "Height", el: "Ύψος" }, unit: "cm", min: 120, max: 230 },
      { id: "weight", type: "number", label: { en: "Weight", el: "Βάρος" }, unit: "kg", min: 30, max: 300 },
      { id: "location", type: "text", label: { en: "City and country", el: "Πόλη και χώρα" } },
      { id: "contact", type: "text", label: { en: "Phone or Instagram, for the call", el: "Τηλέφωνο ή Instagram, για την κλήση" } },
    ],
  },
  {
    id: "goal",
    title: { en: "Your goal", el: "Ο στόχος σου" },
    questions: [
      {
        id: "goal",
        type: "radio",
        label: { en: "Main goal", el: "Κύριος στόχος" },
        options: [
          opt("fat_loss", "Lose fat", "Απώλεια λίπους"),
          opt("muscle", "Build muscle", "Μυϊκή ανάπτυξη"),
          opt("health", "Health and fitness", "Υγεία και φυσική κατάσταση"),
          opt("competition", "Prepare for a competition", "Προετοιμασία για αγώνα"),
        ],
      },
      { id: "target_date", type: "text", label: { en: "A date you're working towards (event, holiday)", el: "Ημερομηνία που στοχεύεις (εκδήλωση, διακοπές)" }, optional: true },
      { id: "why_now", type: "textarea", label: { en: "Why now? What made you decide to start?", el: "Γιατί τώρα; Τι σε έκανε να αποφασίσεις να ξεκινήσεις;" } },
    ],
  },
  {
    id: "training",
    title: { en: "Training", el: "Προπόνηση" },
    questions: [
      {
        id: "experience",
        type: "radio",
        label: { en: "How long have you been training?", el: "Πόσο καιρό προπονείσαι;" },
        options: [
          opt("none", "Not yet", "Δεν έχω ξεκινήσει"),
          opt("lt1", "Less than a year", "Λιγότερο από έναν χρόνο"),
          opt("1to3", "1 to 3 years", "1 με 3 χρόνια"),
          opt("gt3", "More than 3 years", "Πάνω από 3 χρόνια"),
        ],
      },
      {
        id: "days",
        type: "select",
        label: { en: "Days per week you can train", el: "Μέρες την εβδομάδα που μπορείς να προπονηθείς" },
        options: ["2", "3", "4", "5", "6"].map((d) => opt(d, d, d)),
      },
      {
        id: "where",
        type: "radio",
        label: { en: "Where do you train?", el: "Πού προπονείσαι;" },
        options: [opt("gym", "Gym", "Γυμναστήριο"), opt("home", "Home", "Σπίτι"), opt("both", "Both", "Και τα δύο")],
      },
      { id: "equipment", type: "textarea", label: { en: "Equipment you have at home", el: "Εξοπλισμός που έχεις στο σπίτι" }, optional: true },
    ],
  },
  {
    id: "nutrition",
    title: { en: "Nutrition", el: "Διατροφή" },
    questions: [
      {
        id: "meals",
        type: "select",
        label: { en: "Meals per day", el: "Γεύματα την ημέρα" },
        options: ["2", "3", "4", "5", "6"].map((d) => opt(d, d, d)),
      },
      { id: "avoid", type: "text", label: { en: "Foods you don't eat or want to avoid", el: "Τροφές που δεν τρως ή θέλεις να αποφύγεις" }, optional: true },
      { id: "allergies", type: "text", label: { en: "Allergies or intolerances", el: "Αλλεργίες ή δυσανεξίες" }, optional: true },
      {
        id: "alcohol",
        type: "radio",
        label: { en: "Alcohol", el: "Αλκοόλ" },
        options: [opt("never", "Never", "Ποτέ"), opt("sometimes", "Sometimes", "Πού και πού"), opt("weekly", "Most weeks", "Τις περισσότερες εβδομάδες")],
      },
      { id: "supplements", type: "text", label: { en: "Supplements you take now", el: "Συμπληρώματα που παίρνεις τώρα" }, optional: true },
    ],
  },
  {
    id: "health",
    title: { en: "Health", el: "Υγεία" },
    questions: [
      { id: "injuries", type: "textarea", label: { en: "Injuries, past or current", el: "Τραυματισμοί, παλιοί ή τωρινοί" }, optional: true },
      { id: "conditions", type: "textarea", label: { en: "Medical conditions", el: "Παθήσεις" }, optional: true },
      { id: "medication", type: "textarea", label: { en: "Medication", el: "Φάρμακα" }, optional: true },
      { id: "doctor_ok", type: "yesno", label: { en: "Has a doctor cleared you for exercise?", el: "Σου έχει δώσει γιατρός το ελεύθερο για άσκηση;" } },
    ],
  },
  {
    id: "coaching",
    title: { en: "Coaching", el: "Coaching" },
    questions: [
      { id: "coached_before", type: "yesno", label: { en: "Have you worked with a coach before?", el: "Έχεις δουλέψει με coach στο παρελθόν;" } },
      {
        id: "plan",
        type: "radio",
        label: { en: "Which plan interests you?", el: "Ποιο πακέτο σε ενδιαφέρει;" },
        options: [
          opt("month", "One month", "Ένας μήνας"),
          opt("quarter", "Three months", "Τρεις μήνες"),
          opt("half", "Six months", "Έξι μήνες"),
          opt("unsure", "Not sure yet", "Δεν ξέρω ακόμα"),
        ],
      },
      {
        id: "start",
        type: "radio",
        label: { en: "When would you like to start?", el: "Πότε θα ήθελες να ξεκινήσεις;" },
        options: [opt("now", "As soon as possible", "Το συντομότερο"), opt("month", "Within a month", "Μέσα σε έναν μήνα"), opt("later", "Later", "Αργότερα")],
      },
      {
        id: "source",
        type: "select",
        label: { en: "How did you find the coach?", el: "Πώς βρήκες τον coach;" },
        optional: true,
        options: [
          opt("instagram", "Instagram", "Instagram"),
          opt("tiktok", "TikTok", "TikTok"),
          opt("youtube", "YouTube", "YouTube"),
          opt("friend", "A friend", "Από φίλο"),
          opt("search", "Search engine", "Μηχανή αναζήτησης"),
          opt("other", "Other", "Άλλο"),
        ],
      },
    ],
  },
];

const allQuestions = quizSteps.flatMap((s) => s.questions);

// Server-side check: keep only known question ids with short string answers.
export function cleanAnswers(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Record<string, string> = {};
  for (const q of allQuestions) {
    const v = (raw as Record<string, unknown>)[q.id];
    const s = typeof v === "string" ? v.trim().slice(0, 2000) : "";
    if (!s && !q.optional) return null;
    if (s && (q.type === "select" || q.type === "radio") && !q.options.some((o) => o.value === s)) return null;
    if (s && q.type === "yesno" && s !== "yes" && s !== "no") return null;
    if (s) out[q.id] = s;
  }
  return out;
}

// Turn a stored answer back into words for display.
export function answerLabel(q: Question, value: string | undefined, lang: "en" | "el", yesNo: { yes: string; no: string }) {
  if (!value) return "";
  if (q.type === "select" || q.type === "radio") return q.options.find((o) => o.value === value)?.label[lang] ?? value;
  if (q.type === "yesno") return value === "yes" ? yesNo.yes : yesNo.no;
  if (q.type === "number" && q.unit) return `${value} ${q.unit}`;
  return value;
}
