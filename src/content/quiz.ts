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
      { id: "goal_weight", type: "number", label: { en: "Weight you'd like to reach", el: "Βάρος που θα ήθελες να φτάσεις" }, unit: "kg", min: 30, max: 300, optional: true },
      {
        id: "readiness",
        type: "select",
        label: { en: "How ready are you to change your routine? (1 = not yet, 10 = fully)", el: "Πόσο έτοιμος/η είσαι να αλλάξεις την καθημερινότητά σου; (1 = όχι ακόμα, 10 = απόλυτα)" },
        optional: true,
        options: Array.from({ length: 10 }, (_, i) => opt(String(i + 1), String(i + 1), String(i + 1))),
      },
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
      {
        id: "session_length",
        type: "radio",
        label: { en: "How long can a session be?", el: "Πόση ώρα μπορεί να κρατά μια προπόνηση;" },
        optional: true,
        options: [opt("30", "30 min", "30 λεπτά"), opt("45", "45 min", "45 λεπτά"), opt("60", "1 hour", "1 ώρα"), opt("90", "90 min or more", "90 λεπτά και πάνω")],
      },
      { id: "current_routine", type: "textarea", label: { en: "What does your training look like now?", el: "Πώς είναι η προπόνησή σου τώρα;" }, optional: true },
      { id: "likes_dislikes", type: "textarea", label: { en: "Exercises you enjoy, and ones you'd rather avoid", el: "Ασκήσεις που σου αρέσουν και ασκήσεις που θα ήθελες να αποφύγεις" }, optional: true },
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
      {
        id: "cooking",
        type: "radio",
        label: { en: "Where do most of your meals come from?", el: "Από πού προέρχονται τα περισσότερα γεύματά σου;" },
        optional: true,
        options: [opt("home", "I cook at home", "Μαγειρεύω στο σπίτι"), opt("mix", "A mix", "Και τα δύο"), opt("out", "Eating out or delivery", "Έξω ή delivery")],
      },
      { id: "tracked_before", type: "yesno", label: { en: "Have you counted calories or macros before?", el: "Έχεις μετρήσει ποτέ θερμίδες ή μακροθρεπτικά;" }, optional: true },
      { id: "diets_before", type: "text", label: { en: "Diets you've tried before, and how they went", el: "Δίαιτες που έχεις δοκιμάσει και πώς πήγαν" }, optional: true },
      {
        id: "water",
        type: "radio",
        label: { en: "Water per day", el: "Νερό την ημέρα" },
        optional: true,
        options: [opt("lt1", "Less than 1 litre", "Λιγότερο από 1 λίτρο"), opt("1to2", "1 to 2 litres", "1 με 2 λίτρα"), opt("gt2", "More than 2 litres", "Πάνω από 2 λίτρα")],
      },
    ],
  },
  {
    id: "lifestyle",
    title: { en: "Lifestyle", el: "Καθημερινότητα" },
    questions: [
      {
        id: "sleep_hours",
        type: "radio",
        label: { en: "Sleep on a normal night", el: "Ύπνος σε μια συνηθισμένη νύχτα" },
        optional: true,
        options: [opt("lt5", "Under 5 hours", "Κάτω από 5 ώρες"), opt("5to6", "5 to 6", "5 με 6"), opt("6to7", "6 to 7", "6 με 7"), opt("7to8", "7 to 8", "7 με 8"), opt("gt8", "Over 8", "Πάνω από 8")],
      },
      { id: "wake_rested", type: "yesno", label: { en: "Do you usually wake up rested?", el: "Ξυπνάς συνήθως ξεκούραστος/η;" }, optional: true },
      {
        id: "stress",
        type: "radio",
        label: { en: "Stress on a typical day", el: "Άγχος σε μια συνηθισμένη μέρα" },
        optional: true,
        options: [opt("low", "Low", "Χαμηλό"), opt("moderate", "Moderate", "Μέτριο"), opt("high", "High", "Υψηλό"), opt("very_high", "Very high", "Πολύ υψηλό")],
      },
      {
        id: "job_activity",
        type: "radio",
        label: { en: "Your work is mostly", el: "Η δουλειά σου είναι κυρίως" },
        optional: true,
        options: [opt("sitting", "Sitting", "Καθιστική"), opt("mixed", "A mix", "Μικτή"), opt("active", "On my feet or physical", "Όρθια ή χειρωνακτική")],
      },
      {
        id: "steps",
        type: "select",
        label: { en: "Steps per day, roughly", el: "Βήματα την ημέρα, περίπου" },
        optional: true,
        options: [opt("lt5k", "Under 5,000", "Κάτω από 5.000"), opt("5to8k", "5,000 to 8,000", "5.000 με 8.000"), opt("8to12k", "8,000 to 12,000", "8.000 με 12.000"), opt("gt12k", "Over 12,000", "Πάνω από 12.000"), opt("unknown", "I don't know", "Δεν ξέρω")],
      },
      {
        id: "train_time",
        type: "radio",
        label: { en: "When can you usually train?", el: "Πότε μπορείς συνήθως να προπονηθείς;" },
        optional: true,
        options: [opt("morning", "Morning", "Πρωί"), opt("midday", "Midday", "Μεσημέρι"), opt("evening", "Evening", "Βράδυ"), opt("varies", "It varies", "Διαφέρει")],
      },
      { id: "obstacle", type: "textarea", label: { en: "What has stopped you before, and what might get in the way now?", el: "Τι σε σταμάτησε στο παρελθόν και τι μπορεί να σταθεί εμπόδιο τώρα;" }, optional: true },
      {
        id: "contact_pref",
        type: "radio",
        label: { en: "Best way to reach you", el: "Πώς προτιμάς να επικοινωνούμε;" },
        optional: true,
        options: [opt("whatsapp", "WhatsApp", "WhatsApp"), opt("viber", "Viber", "Viber"), opt("phone", "Phone call", "Τηλέφωνο"), opt("email", "Email", "Email")],
      },
    ],
  },
  {
    id: "health",
    title: { en: "Health", el: "Υγεία" },
    questions: [
      { id: "heart", type: "yesno", label: { en: "Has a doctor ever told you that you have a heart condition or high blood pressure?", el: "Σου έχει πει ποτέ γιατρός ότι έχεις καρδιοπάθεια ή υψηλή πίεση;" }, optional: true },
      { id: "chest_pain", type: "yesno", label: { en: "Do you get chest pain, dizziness or faint during or after exercise?", el: "Νιώθεις πόνο στο στήθος, ζάλη ή λιποθυμία κατά ή μετά την άσκηση;" }, optional: true },
      {
        id: "pregnancy",
        type: "radio",
        label: { en: "Are you pregnant or have you given birth in the last 12 months?", el: "Είσαι έγκυος ή έχεις γεννήσει τους τελευταίους 12 μήνες;" },
        optional: true,
        options: [opt("yes", "Yes", "Ναι"), opt("no", "No", "Όχι"), opt("na", "Doesn't apply", "Δεν ισχύει")],
      },
      { id: "smoking", type: "yesno", label: { en: "Do you smoke?", el: "Καπνίζεις;" }, optional: true },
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
        id: "photos_share",
        type: "radio",
        label: { en: "Later on, could your coach ask to show your before/after photos on the site? You can always say no.", el: "Αργότερα, θα μπορούσε ο coach να σου ζητήσει να δείξει τις φωτογραφίες πριν/μετά στο site; Μπορείς πάντα να πεις όχι." },
        optional: true,
        options: [opt("yes", "Yes, ask me", "Ναι, να με ρωτήσει"), opt("anon", "Only without my face", "Μόνο χωρίς το πρόσωπό μου"), opt("no", "No", "Όχι")],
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
