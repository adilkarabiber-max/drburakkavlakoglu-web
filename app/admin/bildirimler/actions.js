'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

async function me() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');
  return { supabase, user };
}

export async function savePushSub(sub, device) {
  const endpoint = String(sub?.endpoint || '');
  const p256dh = String(sub?.keys?.p256dh || '');
  const auth = String(sub?.keys?.auth || '');
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000 || p256dh.length < 40 || auth.length < 10) return { ok: false };
  const { supabase, user } = await me();
  // the same browser may re-subscribe: replace by endpoint
  await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', user.id);
  const { error } = await supabase.from('push_subscriptions').insert({ user_id: user.id, endpoint, p256dh, auth, device: String(device || '').slice(0, 120) || null });
  revalidatePath('/admin/bildirimler');
  return { ok: !error, error: error?.message };
}

export async function removePushSub(id) {
  const { supabase, user } = await me();
  await supabase.from('push_subscriptions').delete().eq('id', String(id)).eq('user_id', user.id);
  revalidatePath('/admin/bildirimler');
  return { ok: true };
}

export async function setPushPref(id, key, on) {
  if (!['new_lead', 'due', 'articles', 'chat', 'digest'].includes(key)) return { ok: false };
  const { supabase, user } = await me();
  const { data } = await supabase.from('push_subscriptions').select('prefs').eq('id', String(id)).eq('user_id', user.id).maybeSingle();
  if (!data) return { ok: false };
  await supabase.from('push_subscriptions').update({ prefs: { ...(data.prefs || {}), [key]: !!on } }).eq('id', String(id)).eq('user_id', user.id);
  revalidatePath('/admin/bildirimler');
  return { ok: true };
}
