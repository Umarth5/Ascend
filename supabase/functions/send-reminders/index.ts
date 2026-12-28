// ASCEND reminder sender — Supabase Edge Function.
// Deployed as: supabase functions deploy send-reminders
// Called every 5 minutes by pg_cron (see supabase/push-setup.sql).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!;
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!;

const WINDOW_MS = 5 * 60 * 1000;

Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization') || '';
  if (auth !== `Bearer ${SERVICE_ROLE_KEY}`) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 });
  }

  webpush.setVapidDetails('mailto:ascend-app@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const { data: rows, error } = await admin
    .from('app_data')
    .select('user_id, state');
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let sent = 0;
  for (const row of rows || []) {
    const tasks = Array.isArray(row.state?.tasks) ? row.state.tasks : [];
    const due = tasks.filter((t: any) => {
      if (!t || t.done || !t.remindAt) return false;
      const ts = Date.parse(t.remindAt);
      return !Number.isNaN(ts) && ts > windowStart && ts <= now;
    });
    if (!due.length) continue;

    const { data: subs } = await admin
      .from('push_subscriptions')
      .select('endpoint, subscription')
      .eq('user_id', row.user_id);
    if (!subs || !subs.length) continue;

    for (const task of due) {
      const payload = JSON.stringify({
        title: 'ASCEND',
        body: task.title || 'Task reminder',
        tag: 'task-' + (task.id || task.title),
      });
      for (const sub of subs) {
        try {
          await webpush.sendNotification(sub.subscription, payload);
          sent++;
        } catch (e) {
          const status = e?.statusCode || 0;
          if (status === 404 || status === 410) {
            await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
          }
        }
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, sent }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
