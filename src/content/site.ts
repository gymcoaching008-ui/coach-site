// Placeholder brand and plan data. Phase 2 moves plans into the database
// so the coach can edit them from the admin dashboard.

export const brand = {
  name: "coach.",
  fullName: "Coach",
  email: "hello@example.com",
  social: [
    { name: "Instagram", href: "https://instagram.com/" },
    { name: "YouTube", href: "https://youtube.com/" },
  ],
};

export type PlanId = "month" | "quarter" | "half";

export const plans: { id: PlanId; months: number; price: number }[] = [
  { id: "month", months: 1, price: 120 },
  { id: "quarter", months: 3, price: 330 },
  { id: "half", months: 6, price: 600 },
];
