# ASCEND

A single-file productivity app — build your day, become your best.

- Tasks, habits, goals, planner, focus timer, journal, challenges
- XP, levels, and streaks
- 12 themes (6 dark, 6 light)
- 8 fully translated languages (English, Bangla, Hindi, Urdu, Arabic, Spanish, French, Russian) with full RTL support
- AI Coach replies in every supported language
- Cloud sync via Supabase (magic-link login, offline-first — localStorage stays the source of truth)
- Push notifications for task reminders, even when the app is closed

## Run

Open `index.html` in any browser. No build step, no dependencies to install.

## Cloud sync setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Run the `app_data` table SQL from the setup guide (table + row-level security policy).
3. The project URL and publishable key are already configured in `index.html`.

## Push notification setup (one time)

Push reminders are sent by a small Supabase Edge Function on a 5-minute schedule. After deploying, every device where you pressed "Enable push" in Settings receives reminders for tasks with a set reminder time.

1. Install the Supabase CLI (needs [Node.js](https://nodejs.org) once):
   ```
   npm install -g supabase
   ```
2. Log in (create an access token at Dashboard > Account > Access Tokens):
   ```
   supabase login
   ```
3. Link this project:
   ```
   supabase link --project-ref vxwtywypfojccldhnmhu
   ```
4. Deploy the reminder sender:
   ```
   supabase functions deploy send-reminders
   ```
5. Set the VAPID keys as secrets (they authenticate the pushes; the public key is also in `index.html`):
   ```
   supabase secrets set VAPID_PUBLIC_KEY=<public key> VAPID_PRIVATE_KEY=<private key>
   ```
6. In the Supabase Dashboard, open **SQL Editor**, paste the whole content of `supabase/push-setup.sql`, replace `<SERVICE_ROLE_KEY>` with your service_role key, and run it. This creates the `push_subscriptions` table and schedules the sender.

Until steps 1–6 are done, "Enable push" still works and subscriptions are saved, but reminders are not sent yet.
