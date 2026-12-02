# Meridian Outreach

Launch-outreach tracker for The Meridian, meant to run on a BPC subdomain
(for example `outreach.<bpc-domain>`). Next.js 14 + Supabase (database and email/password
accounts), deployed on Vercel.

## Who can do what

| | Visitor (no account) | Signed in | Who added it, or an admin |
|---|---|---|---|
| Browse, search, filter, view targets and activity | yes | yes | yes |
| Add a target, log activity | sent to log in first | yes | yes |
| Edit, change stage, delete a target | no | no | yes |
| Delete an activity entry | no | their own | yes |

Anyone can create a free account. The 15 seeded targets have no owner, so only admins can
edit them: make yourself an admin after signing up (step 1.4).

Enforced in three places, not just by hiding buttons:
1. `middleware.ts` sends guests from `/targets/new` to `/login?redirect=/targets/new`; after
   logging in (or confirming their email) they land straight on the form.
2. Every server action in `app/actions.ts` checks the session and ownership before writing.
   `POST /api/targets` answers `401` without a session.
3. Writes run as the signed-in user, so Supabase row level security
   (`supabase/public-read-auth-write.sql`) rejects anything else in the database itself.

The site sends `noindex` headers and a `robots.txt` that blocks crawlers.

## 1. Create the database (Supabase, free tier is enough)

1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`, then `supabase/public-read-auth-write.sql`, then
   `supabase/seed.sql` to load the 15 launch targets. (Existing project: just run
   `supabase/public-read-auth-write.sql`. It's safe to run twice.)
3. **Authentication → URL Configuration**: set **Site URL** to the live address and add
   `http://localhost:3000/**` and `https://outreach.<bpc-domain>/**` to **Redirect URLs**, so the
   confirmation email can send people back to the form. (For quick local testing you can turn
   off **Authentication → Sign In / Providers → Email → Confirm email**; new accounts are then
   signed in immediately.) Supabase's built-in email sender is rate-limited; add your own SMTP
   under **Authentication → Emails** before launch.
4. Sign up on the site, then make yourself an admin with the snippet at the bottom of
   `supabase/public-read-auth-write.sql`.

## 2. Run it locally

```bash
cp .env.example .env.local   # paste the project URL, publishable key and secret key
npm install
npm run dev                  # http://localhost:3000
```

## 3. Deploy on Vercel

1. Push this folder to a GitHub repo and import it in Vercel (framework: Next.js).
2. Add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` under **Settings → Environment Variables**. Never prefix the secret key with `NEXT_PUBLIC_`.
3. **Settings → Domains**: add `outreach.<bpc-domain>`.

## 4. Point the subdomain (at BPC's DNS host)

Add the record Vercel shows, usually:

| Type  | Name       | Value                  |
|-------|------------|------------------------|
| CNAME | `outreach` | `cname.vercel-dns.com` |

HTTPS is issued automatically once DNS resolves.

## What's where

- `app/page.tsx`: targets table, summary, filters, inline stage changes
- `app/targets/[id]/page.tsx`: edit a target, log and view its activity
- `app/activity/page.tsx`: all activity across targets
- `app/actions.ts`: every write goes through these server actions (session + owner checks)
- `app/api/targets/route.ts`: JSON API: `GET` public search, `POST` signed-in only (401 otherwise)
- `app/login`, `app/signup`, `app/auth/`: accounts, sign-out, and the email-confirmation callback
- `middleware.ts`: keeps sessions fresh; guards `/targets/new`
- `lib/auth.ts`: `getViewer()` (who's looking, never throws for guests) and `canEdit()`
- `supabase/schema.sql`: tables and triggers (logging activity updates "last contact")
- `supabase/public-read-auth-write.sql`: owners, admins and row level security policies
- `lib/supabase/server.ts`: server-only read connection (secret key); `lib/supabase/auth.ts`: acts as the signed-in user
