-- ASCEND push notifications: one-time setup in the Supabase SQL Editor.
-- Stores push subscriptions, then schedules the reminder sender to run every 5 minutes.

-- 1. Table that stores each device's push subscription.
create table if not exists push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

alter table push_subscriptions enable row level security;

drop policy if exists "own rows only" on push_subscriptions;
create policy "own rows only" on push_subscriptions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Extensions needed to run the sender on a schedule.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 3. Call the send-reminders Edge Function every 5 minutes.
--    Replace <SERVICE_ROLE_KEY> with your service_role key
--    (Supabase Dashboard > Project Settings > API keys).
--    This key stays inside your database — never put it in the app code.
select cron.schedule(
  'ascend-send-reminders',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://vxwtywypfojccldhnmhu.supabase.co/functions/v1/send-reminders',
    headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
