# Coach site

Public site, client area and admin dashboard for an online coach. Built from the Coach Site Blueprint.

Status: **phase 2 of 5** done. Home page plus about, results, contact, privacy (draft), sign-up, sign-in and reset-password, in Greek and English. Forms validate but do not send anything until phase 3 connects Supabase and email. Everything is placeholder content; text in [square brackets] must be replaced.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /el or /en
npm run build      # production build
```

Needs Node 20 or newer.

## Where things are

| What | File |
| --- | --- |
| Greek and English text | `src/app/[lang]/dictionaries/el.json`, `en.json` |
| Brand name, email, social links, plan prices | `src/content/site.ts` |
| Colours and fonts (design tokens) | `src/app/globals.css` |
| Home page sections | `src/app/[lang]/page.tsx` |
| Header, footer, hero, dial, forms, page header | `src/components/` |
| Inner pages | `src/app/[lang]/<page>/page.tsx` |
| Language redirect | `src/proxy.ts` |

## Placeholders to replace

- Brand name "coach.", email, social links
- The coach introduction text
- Plan names, prices and features (move to the database in phase 2)
- Coach photo and before/after photos (only with each client's written consent)

## Notes

- Next.js 16 with cache components. Read `node_modules/next/dist/docs/` before changing routing or caching; several APIs differ from older versions.
- Languages use Next's built-in dictionary pattern rather than next-intl. English is the default; `/` redirects to `/en`.
- One typeface, Commissioner, self-hosted from npm, with full Greek support.
