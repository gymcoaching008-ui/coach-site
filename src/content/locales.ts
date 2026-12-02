export const locales = ["el", "en"] as const;
export const defaultLocale = "el";
export type Locale = (typeof locales)[number];

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
