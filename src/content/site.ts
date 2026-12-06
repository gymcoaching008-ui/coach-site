// Placeholder brand and plan data. Phase 2 moves plans into the database
// so the coach can edit them from the admin dashboard.

export const brand = {
  name: "statharas.",
  fullName: "Stathis Statharas",
  email: "hello@statharas.com",
  // Add his real profiles here, e.g. { name: "Instagram", href: "https://instagram.com/HANDLE" }.
  // Empty = no social links shown (better than links to Instagram's home page).
  social: [] as { name: string; href: string }[],
};

export type PlanId = "month" | "quarter" | "half";

export const plans: { id: PlanId; months: number; price: number }[] = [
  { id: "month", months: 1, price: 120 },
  { id: "quarter", months: 3, price: 330 },
  { id: "half", months: 6, price: 600 },
];
