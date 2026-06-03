-- Vinylog cloud sync schema + full setup guide.
--
-- One row per user mirrors the six localStorage stores as JSONB. It is plain
-- PostgreSQL, so the whole table is portable with `pg_dump` to any Postgres
-- host. `email` is stored so a future move can re-match users by their Google
-- account. Row Level Security ensures each user can only touch their own row,
-- which is why the browser anon key is safe to ship publicly.
--
-- ─────────────────────────────────────────────────────────────────────────────
-- SETUP (do this once to turn cloud sync on; until then the app is local-only)
-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Create a free project at https://supabase.com
-- 2. Project Settings → API: copy `Project URL` and the `anon` `public` key.
-- 3. SQL Editor → New query → paste THIS FILE → Run (creates the table + RLS).
-- 4. Authentication → Providers → Google: enable it. In Google Cloud Console
--    (console.cloud.google.com) → APIs & Services → Credentials → Create
--    OAuth client ID (type: Web application). Add the redirect URI that
--    Supabase shows: https://<project-ref>.supabase.co/auth/v1/callback .
--    Paste the resulting Client ID / Secret into Supabase's Google provider.
-- 5. Authentication → URL Configuration: add your app origins to Site URL /
--    Redirect URLs (local: http://localhost:5180 , plus the prod domain).
-- 6. Put the two values in `.env.local` (git-ignored) and in Vercel envs:
--      VITE_SUPABASE_URL=https://<project-ref>.supabase.co
--      VITE_SUPABASE_ANON_KEY=<anon public key>
-- 7. Restart Vite / redeploy. Login UI now appears; first login uploads and
--    merges the current browser's data into the cloud.
--
-- To move off Supabase later: pg_dump public.user_data → restore on the new
-- Postgres; wire Google OAuth there and match users by `email` (or Google sub).
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  collection jsonb not null default '[]'::jsonb,
  wantlist   jsonb not null default '[]'::jsonb,
  journal    jsonb not null default '{}'::jsonb,
  curations  jsonb not null default '[]'::jsonb,
  username   text,
  theme      text,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

-- Recreate policies idempotently so re-running this file is safe.
drop policy if exists "user_data own select" on public.user_data;
drop policy if exists "user_data own insert" on public.user_data;
drop policy if exists "user_data own update" on public.user_data;

create policy "user_data own select" on public.user_data
  for select using (auth.uid() = user_id);

create policy "user_data own insert" on public.user_data
  for insert with check (auth.uid() = user_id);

create policy "user_data own update" on public.user_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
