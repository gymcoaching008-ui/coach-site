export const locales = ["el", "en"] as const;
// Greek is the default: "/" and links without a language open the Greek site.
export const defaultLocale = "el";
export type Locale = (typeof locales)[number];

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
