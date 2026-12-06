# Coach site

Public site, client area and admin dashboard for an online coach. Built from the Coach Site Blueprint.

Status: **phase 6** done (program builder, PDF export, site content editing at /admin/site, emails, Google sign-in). Earlier: phase 5 done. Athletes send weekly check-ins (weight, measurements, notes, up to 3 private photos), see their history with the coach's replies, a weight chart and account settings; the coach sees photos, the chart and deletion requests in each athlete's profile. Coach dashboard at /admin. Public site (English default, Greek at /el), real accounts with Supabase (sign-up with email confirmation, sign-in, password reset, sign-out), the questionnaire, and the waiting page. Text in [square brackets] is placeholder content.

## Supabase

- Project: `coach-site` (London, eu-west-2). Schema and security rules: `supabase/migrations/`.
- Every table has row-level security; clients see only their own rows, and only the coach (role `admin`) can change status, plans, payments and programs.
- Status flow: `registered` (signed up) -> `pending` (quiz sent) -> `active` (coach records a payment) -> expired after `ends_on`.
- Make the coach an admin once he has signed up: `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'COACH EMAIL');
```

Or add the email to `private.coach_invites`: the account becomes coach automatically once its email is confirmed. gymcoaching008@gmail.com is already invited.

```sql
insert into private.coach_invites values ('someone@example.com');`
- Environment variables (local `.env.local`, and in Vercel): see `.env.example`.
- Before launch: custom SMTP (for example Resend) so emails reach every client; the built-in sender only emails Supabase team members.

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
