# Coach site

Public site, client area and admin dashboard for an online coach. Built from the Coach Site Blueprint.

Status: **phase 1 of 5** (foundation and home page). Everything is placeholder content.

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
| Brand name, email, social links, package prices | `src/content/site.ts` |
| Colours and fonts (design tokens) | `src/app/globals.css` |
| Home page sections | `src/app/[lang]/page.tsx` |
| Header, footer, before/after slider | `src/components/` |
| Language redirect | `src/proxy.ts` |

## Placeholders to replace

- Brand name "Forma", email, social links
- Credential numbers and the story quote
- Package names and prices (move to the database in phase 2)
- Coach photo in the hero, and before/after photos (only with each client's written consent)

## Notes

- Next.js 16 with cache components. Read `node_modules/next/dist/docs/` before changing routing or caching; several APIs differ from older versions.
- Languages use Next's built-in dictionary pattern rather than next-intl.
- Fonts are self-hosted from npm (Fira Sans Extra Condensed, Commissioner), both with full Greek support.
