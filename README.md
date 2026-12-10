# Todo – a simple to-do list web app

Users sign up, log in, and manage their own to-do lists and items. All data is stored on the server (Supabase Postgres) and protected with Row Level Security, so one user can never read or change another user's data.

**Live URL:** _add your Vercel URL here_
**Test account:** _add email / password here_ (has one list with a mix of done and open items)

## What was built
- Sign up, log in, log out with clear errors (wrong credentials, duplicate account, empty fields)
- Session persists across refreshes; signed-out visitors are redirected to `/login`
- Lists: create, rename, delete (with confirmation), each shows its open-item count
- Items: add, edit, mark done / not done, delete; done items are struck through and sorted last
- Responsive layout (phone and desktop), automatic dark mode, labelled controls for screen readers

## Stack and hosting
Next.js (App Router, TypeScript, Tailwind) · Supabase Auth + Postgres (passwords are hashed by Supabase) · hosted on Vercel (HTTPS).

## Run locally
1. Install Node.js 20+.
2. Create a free project at https://supabase.com. In the SQL Editor run `supabase/schema.sql`.
3. In Supabase go to Authentication → Providers → Email and turn off "Confirm email" (optional, avoids waiting for emails).
4. Copy `.env.example` to `.env.local` and fill in the Project URL and anon key (Project Settings → API).
5. `npm install` then `npm run dev` and open http://localhost:3000.

Secrets live only in `.env.local` / Vercel environment variables, never in the repo.

## Known issues
- No password reset, sharing, or drag-and-drop reordering (stretch goals not attempted).
- Passwords must be at least 6 characters.
