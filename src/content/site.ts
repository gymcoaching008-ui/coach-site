// Placeholder brand and package data for phase 1.
// Phase 2 moves packages into the database so the coach can edit them.

export const brand = {
  name: "Forma",
  fullName: "Forma Coaching",
  email: "coaching@example.com",
  social: [
    { name: "Instagram", href: "https://instagram.com/" },
    { name: "TikTok", href: "https://tiktok.com/" },
    { name: "YouTube", href: "https://youtube.com/" },
  ],
};

export type PackageId = "starter" | "performance" | "elite" | "prep" | "prepPro" | "season";

export const packages: {
  id: PackageId;
  group: "standard" | "pro";
  months: number;
  price: number;
}[] = [
  { id: "starter", group: "standard", months: 1, price: 129 },
  { id: "performance", group: "standard", months: 3, price: 349 },
  { id: "elite", group: "standard", months: 6, price: 599 },
  { id: "prep", group: "pro", months: 1, price: 179 },
  { id: "prepPro", group: "pro", months: 3, price: 479 },
  { id: "season", group: "pro", months: 6, price: 899 },
];
