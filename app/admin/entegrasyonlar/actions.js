'use server';

import { isAdmin } from '@/lib/roles';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createClient as createPlainClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase/env';
import { cleanTracking, invalidFields } from '@/lib/tracking';
import { findIntegration } from '@/lib/integrations';

export async function saveTracking(formData) {
  const slug = String(formData.get('slug') || '');
  const it = findIntegration(slug);
  if (!it) redirect('/admin/entegrasyonlar');
  const back = `/admin/entegrasyonlar/${slug}`;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  // Protected integrations (Analytics, Search Console): explicit confirmation + the user's own password
  if (it.secure) {
    if (formData.get('confirm') !== 'on') redirect(`${back}?hata=onay`);
    const password = String(formData.get('password') || '');
    if (!password || !user.email) redirect(`${back}?hata=sifre`);
    const check = createPlainClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error: pwErr } = await check.auth.signInWithPassword({ email: user.email, password });
    if (pwErr) redirect(`${back}?hata=sifre`);
    await check.auth.signOut({ scope: 'local' }).catch(() => {});
  }

  const raw = {};
  it.fields.forEach((f) => (raw[f.name] = formData.get(f.name)));
  const bad = invalidFields(raw);
  if (bad.length) redirect(`${back}?hata=${bad.join(',')}`);

  const { data: cur } = await supabase.from('site_settings').select('value').eq('key', 'tracking').maybeSingle();
  const merged = { ...(cur?.value || {}) };
  it.fields.forEach((f) => delete merged[f.name]);
  const value = cleanTracking({ ...merged, ...raw });

  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'tracking', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) redirect(`${back}?hata=kayit`);
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=1`);
}

// Used by the lock on protected integrations: checks the signed-in user's own password
export async function verifyIntegrationPassword(password) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, error: 'Oturum bulunamadı. Lütfen yeniden giriş yapın.' };
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekli.' };
  const check = createPlainClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await check.auth.signInWithPassword({ email: user.email, password: String(password || '') });
  await check.auth.signOut({ scope: 'local' }).catch(() => {});
  return error ? { ok: false, error: 'Şifre doğrulanamadı.' } : { ok: true };
}
