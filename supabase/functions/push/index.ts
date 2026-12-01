import { createClient } from 'npm:@supabase/supabase-js@2.49.4';
import { generateVapid, sendPush } from './webpush.ts';

// Deploy with verify_jwt = false (the database calls it with x-push-secret).
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(URL_, SERVICE, { auth: { persistSession: false } });
const SUBJECT = 'https://www.drburakkavlakoglu.com';
const CAT: Record<string, string> = { bariatric: 'Obezite cerrahisi', metabolic: 'Metabolik cerrahi', oncologic: 'Onkolojik cerrahi' };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Greeting by Istanbul local time
const greeting = () => {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Europe/Istanbul' }).format(new Date()));
  return h >= 5 && h < 12 ? 'Günaydın' : h >= 12 && h < 18 ? 'İyi günler' : 'İyi akşamlar';
};

async function config() {
  const { data } = await db.from('push_config').select('vapid_public, vapid_private_jwk, trigger_secret').eq('id', 1).single();
  if (data?.vapid_public && data?.vapid_private_jwk) return data;
  const v = await generateVapid();
  // only set if still empty (no race between parallel cold starts)
  await db.from('push_config').update({ vapid_public: v.publicKey, vapid_private_jwk: v.privateJwk }).eq('id', 1).is('vapid_public', null);
  const { data: again } = await db.from('push_config').select('vapid_public, vapid_private_jwk, trigger_secret').eq('id', 1).single();
  return again!;
}

type Sub = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string; prefs: Record<string, boolean> };

async function deliver(subs: Sub[], data: Record<string, unknown>) {
  if (!subs.length) return { sent: 0, failed: 0 };
  const c = await config();
  const vapid = { publicKey: c.vapid_public, privateJwk: c.vapid_private_jwk, subject: SUBJECT };
  let sent = 0;
  let failed = 0;
  const statuses: number[] = [];
  await Promise.all(subs.map(async (s) => {
    try {
      const st = await sendPush(s, data, vapid);
      statuses.push(st);
      if (st >= 200 && st < 300) {
        sent++;
        await db.from('push_subscriptions').update({ last_used_at: new Date().toISOString() }).eq('id', s.id);
      } else {
        failed++;
        if (st === 404 || st === 410) await db.from('push_subscriptions').delete().eq('id', s.id);
      }
    } catch (_e) {
      failed++;
    }
  }));
  return { sent, failed, statuses };
}

async function staffSubs(pref: string, onlyUsers?: string[]) {
  let q = db.from('profiles').select('id').eq('is_active', true).in('role', ['admin', 'developer', 'coordinator']);
  if (onlyUsers?.length) q = q.in('id', onlyUsers);
  const { data: staff } = await q;
  const ids = (staff || []).map((s) => s.id);
  if (!ids.length) return [];
  const { data } = await db.from('push_subscriptions').select('id, user_id, endpoint, p256dh, auth, prefs').in('user_id', ids);
  return ((data || []) as Sub[]).filter((s) => s.prefs?.[pref] !== false);
}

const shortName = (n: string) => {
  const p = String(n || '').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0] || 'Hasta';
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (req.method === 'GET') {
      const c = await config();
      return json({ publicKey: c.vapid_public }, 200);
    }
    const body = await req.json().catch(() => ({}));
    const secret = req.headers.get('x-push-secret');

    // System calls from the database (new lead trigger, live chat, due follow-ups cron)
    if (secret) {
      const c = await config();
      if (secret !== c.trigger_secret) return json({ error: 'forbidden' }, 403);
      if (body.type === 'lead' && /^[0-9a-f-]{36}$/i.test(body.lead_id || '')) {
        const { data: l } = await db.from('leads').select('id, lead_no, full_name, locale, details, treatment_categories(key)').eq('id', body.lead_id).maybeSingle();
        if (!l) return json({ ok: false });
        const treat = (l.details as { treatment_choice?: string })?.treatment_choice || CAT[(l.treatment_categories as { key?: string } | null)?.key || ''] || '';
        const r = await deliver(await staffSubs('new_lead'), {
          title: `Yeni hasta talebi #${l.lead_no}`,
          body: [shortName(l.full_name), treat, String(l.locale || '').toUpperCase()].filter(Boolean).join(' · '),
          url: `/admin/leads/${l.id}`,
          tag: `lead-${l.id}`,
        });
        return json({ ok: true, ...r });
      }
      if (body.type === 'chat' && /^[0-9a-f-]{36}$/i.test(body.thread_id || '')) {
        const { data: t } = await db.from('chat_threads').select('id, name, locale, last_preview').eq('id', body.thread_id).maybeSingle();
        if (!t) return json({ ok: false });
        const r = await deliver(await staffSubs('chat'), {
          title: `Canlı destek · ${shortName(t.name || 'Ziyaretçi')} (${String(t.locale || '').toUpperCase()})`,
          body: String(t.last_preview || '').slice(0, 140),
          url: `/admin/canli-destek?t=${t.id}`,
          tag: `chat-${t.id}`,
        });
        return json({ ok: true, ...r });
      }
      if (body.type === 'article' && /^[0-9a-f-]{36}$/i.test(body.post_id || '')) {
        const { data: a } = await db.from('blog_posts').select('id, title, locale, review_status').eq('id', body.post_id).maybeSingle();
        if (!a || !['doctor', 'ready'].includes(a.review_status)) return json({ ok: false });
        const r = await deliver(await staffSubs('articles'), {
          title: 'Yeni makale onayınızı bekliyor',
          body: `${String(a.title || '').slice(0, 120)} (${String(a.locale || '').toUpperCase()})`,
          url: '/admin/onay',
          tag: `article-${a.id}`,
        });
        return json({ ok: true, ...r });
      }
      if (body.type === 'faq') {
        const { count } = await db.from('faq_items').select('id', { count: 'exact', head: true }).eq('review_status', 'doctor');
        if (!count) return json({ ok: false });
        const r = await deliver(await staffSubs('articles'), {
          title: 'Sık sorulan sorular onayınızı bekliyor',
          body: `${count} yeni soru-cevap onay bekliyor`,
          url: '/admin/onay',
          tag: 'faq-review',
        });
        return json({ ok: true, ...r });
      }
      if (body.type === 'digest' && typeof body.text === 'string' && body.text.trim()) {
        // Personal morning summary: "Günaydın <ad>" + what Claude did
        const { data: staff } = await db.from('profiles').select('id, full_name, username').eq('is_active', true).in('role', ['admin', 'developer']);
        let sent = 0;
        const hi = greeting();
        for (const p of staff || []) {
          const subs = await staffSubs('digest', [p.id]);
          if (!subs.length) continue;
          const first = String(p.full_name || p.username || '').trim().split(/\s+/)[0] || '';
          const r = await deliver(subs, {
            title: `${hi} ${first}`.trim(),
            body: String(body.text).slice(0, 300),
            url: String(body.url || '/admin/onay'),
            tag: `digest-${new Date().toISOString().slice(0, 10)}`,
          });
          sent += r.sent;
        }
        return json({ ok: true, sent });
      }
      if (body.type === 'due') {
        const now = new Date();
        const { data: due } = await db
          .from('leads')
          .select('id, full_name, next_action, next_action_at, due_notified_at, assigned_to, status')
          .lte('next_action_at', now.toISOString())
          .gte('next_action_at', new Date(now.getTime() - 86400000).toISOString())
          .not('status', 'in', '(completed,lost)')
          .limit(100);
        let total = 0;
        for (const l of due || []) {
          if (l.due_notified_at && new Date(l.due_notified_at) >= new Date(l.next_action_at)) continue;
          const subs = await staffSubs('due', l.assigned_to ? [l.assigned_to] : undefined);
          const r = await deliver(subs, { title: 'Takip zamanı', body: `${shortName(l.full_name)} · ${l.next_action || 'Hastaya dönüş yap'}`, url: `/admin/leads/${l.id}`, tag: `due-${l.id}` });
          total += r.sent;
          await db.from('leads').update({ due_notified_at: now.toISOString() }).eq('id', l.id);
        }
        return json({ ok: true, sent: total });
      }
      return json({ error: 'bad request' }, 400);
    }

    // Signed-in staff: test notification to their own devices
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await db.auth.getUser(token);
    if (!u?.user) return json({ error: 'unauthorized' }, 401);
    if (body.type === 'test') {
      const { data } = await db.from('push_subscriptions').select('id, user_id, endpoint, p256dh, auth, prefs').eq('user_id', u.user.id);
      const only = body.endpoint ? ((data || []) as Sub[]).filter((s) => s.endpoint === body.endpoint) : ((data || []) as Sub[]);
      const r = await deliver(only, { title: 'Bildirimler açık', body: 'Yeni talepler, canlı destek mesajları ve takip hatırlatmaları bu cihaza gelecek.', url: '/admin', tag: 'test' });
      return json({ ok: true, ...r });
    }
    return json({ error: 'bad request' }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
