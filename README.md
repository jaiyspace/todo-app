# Todo – a simple to-do list web app

Users sign up, log in, and manage their own to-do lists and items. All data is stored on the server (Supabase Postgres) and protected with Row Level Security, so one user can never read or change another user's data.

**Live URL:** https://todo-app-nu-henna-23.vercel.app
**Test account:** email `jaiycreate@gmail.com` · password `Skillbridgeteam` (has a list with a mix of done and open items)

## What was built
- Sign up with a name, email and password; a profile page lets users change their name. Log in and out with clear errors (wrong credentials, duplicate account, empty fields)
- Session persists across refreshes; signed-out visitors are redirected to `/login`
- Lists: create, rename, delete (with confirmation), each shows its open-item count
- Items: add, edit, mark done / not done, delete; done items are struck through and sorted last
- Items can have an optional due date; overdue open items are highlighted
- Filter a list by All / Open / Done / Overdue, sort by due date, newest or your own order, and "Clear completed"
- Reorder items in "My order" mode with the up/down buttons (keyboard and touch) or by drag and drop on desktop
- Password reset by email (Forgot your password? on the login page)
- Dark mode (follows the device, with a manual toggle), keyboard navigation, screen-reader labels, skip link
- Automated checks (lint, unit tests, build) run on every push via GitHub Actions

## Stack and hosting
Next.js (App Router, TypeScript, Tailwind) · Supabase Auth + Postgres (passwords are hashed by Supabase) · hosted on Vercel (HTTPS).

## Run locally
1. Install Node.js 20+.
2. Create a free project at https://supabase.com. In the SQL Editor run `supabase/schema.sql`. (If you created the tables earlier, run `supabase/migration-2.sql` once to add due dates and ordering.)
3. In Supabase go to Authentication → Providers → Email and turn off "Confirm email" (optional, avoids waiting for emails).
4. Copy `.env.example` to `.env.local` and fill in the Project URL and anon key (Project Settings → API).
5. `npm install` then `npm run dev` and open http://localhost:3000.

Secrets live only in `.env.local` / Vercel environment variables, never in the repo.

## Known issues
- Sharing a list with another user and Google/GitHub sign-in are not implemented.
- Password-reset emails use Supabase's built-in mail sender, which is rate limited.
- Drag and drop works with a mouse; on touch devices use the up/down buttons.
- Passwords must be at least 6 characters.
