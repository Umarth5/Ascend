# ASCEND

A single-file productivity app — build your day, become your best.

- Tasks, habits, goals, planner, focus timer, journal, challenges
- XP, levels, and streaks
- 12 themes (6 dark, 6 light)
- 5 fully translated languages (English, Bangla, Hindi, Urdu, Arabic) with full RTL support
- Cloud sync via Supabase (magic-link login, offline-first — localStorage stays the source of truth)

## Run

Open `index.html` in any browser. No build step, no dependencies to install.

## Cloud sync setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Run the `app_data` table SQL from the setup guide (table + row-level security policy).
3. The project URL and publishable key are already configured in `index.html`.
