'use server';

import { isAdmin, canDelete } from '@/lib/roles';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

async function admin(devOnly = false) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) redirect('/admin');
  if (devOnly && !canDelete(p.role)) redirect('/admin/ayarlar');
  return { supabase, user };
}

async function save(supabase, value) {
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'maintenance', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidateTag('site_settings');
  revalidatePath('/admin/ayarlar');
  return !error;
}

export async function toggleMaintenance(formData) {
  const { supabase, user } = await admin(true);
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'maintenance').maybeSingle();
  const cur = data?.value || {};
  const enabled = formData.get('enabled') === '1';
  const ok = await save(supabase, { ...cur, enabled, changed_by: user.email, changed_at: new Date().toISOString() });
  redirect(`/admin/ayarlar?b=bakim&${ok ? (enabled ? 'acik=1' : 'kapali=1') : 'hata=1'}`);
}

export async function saveMaintenanceText(formData) {
  const { supabase } = await admin(true);
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'maintenance').maybeSingle();
  const cur = data?.value || {};
  const msg = {};
  ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'].forEach((l) => {
    const h = String(formData.get(`h_${l}`) || '').trim().slice(0, 120);
    const p = String(formData.get(`p_${l}`) || '').trim().slice(0, 600);
    if (h || p) msg[l] = { h, p };
  });
  const ok = await save(supabase, { ...cur, messages: msg });
  redirect(`/admin/ayarlar?b=bakim&${ok ? 'ok=1' : 'hata=1'}`);
}

const LOCS = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];

export async function saveLocales(formData) {
  const { supabase } = await admin();
  const enabled = LOCS.filter((l) => formData.get(`loc_${l}`) === 'on');
  let def = String(formData.get('default') || '');
  if (!enabled.length) redirect('/admin/ayarlar?b=diller&hata=dil');
  if (!enabled.includes(def)) def = enabled[0];
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'locales', value: { enabled, default: def }, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  redirect(`/admin/ayarlar?b=diller&${error ? 'hata=1' : 'dilok=1'}`);
}

export async function saveCountries(formData) {
  const { supabase } = await admin();
  const { COUNTRY_CODES } = await import('@/lib/i18n');
  const enabled = COUNTRY_CODES.filter((c) => formData.get(`cc_${c}`) === 'on');
  if (!enabled.length) redirect('/admin/ayarlar?b=ulkeler&hata=ulke');
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'countries', value: { enabled }, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  redirect(`/admin/ayarlar?b=ulkeler&${error ? 'hata=1' : 'ulkeok=1'}`);
}

const t = (v, n) => String(v ?? '').trim().slice(0, n);
const url = (v) => {
  const s = t(v, 300);
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString().replace(/^http:/, 'https:') : null;
  } catch {
    return 'bad';
  }
};

export async function saveContact(formData) {
  const { supabase } = await admin();
  const back = (e) => redirect(`/admin/ayarlar?b=iletisim&hata=${e}`);

  const phone = t(formData.get('phone'), 40);
  const wa = t(formData.get('whatsapp'), 30).replace(/[^\d+]/g, '');
  const email = t(formData.get('email'), 160).toLowerCase();
  const address = t(formData.get('address'), 200);
  if (phone && !/^\+?[\d\s()\-/]{6,30}$/.test(phone)) back('tel');
  if (wa && !/^\+?[1-9]\d{6,14}$/.test(wa)) back('wa');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back('mail');

  const social = {};
  for (const k of ['instagram', 'facebook', 'youtube', 'linkedin']) {
    const u = url(formData.get(k));
    if (u === 'bad') back('url');
    social[k] = u;
  }
  const reviews = {};
  for (const k of ['google', 'trustpilot']) {
    const u = url(formData.get(`${k}_url`));
    if (u === 'bad') back('url');
    const r = Number(String(formData.get(`${k}_rating`) || '').replace(',', '.'));
    const c = Number(formData.get(`${k}_count`));
    reviews[`${k}_url`] = u;
    reviews[`${k}_rating`] = r >= 1 && r <= 5 ? Math.round(r * 10) / 10 : null;
    reviews[`${k}_count`] = Number.isInteger(c) && c > 0 ? c : null;
  }

  const { data: cur } = await supabase.from('site_settings').select('key, value').in('key', ['contact', 'reviews']);
  const old = Object.fromEntries((cur || []).map((r) => [r.key, r.value || {}]));
  const now = new Date().toISOString();
  const { error } = await supabase.from('site_settings').upsert(
    [
      { key: 'contact', value: { ...(old.contact || {}), phone: phone || null, whatsapp: wa || null, email: email || null, address: address || null }, is_public: true, updated_at: now },
      { key: 'social', value: social, is_public: true, updated_at: now },
      { key: 'reviews', value: { ...(old.reviews || {}), ...reviews }, is_public: true, updated_at: now },
    ],
    { onConflict: 'key' },
  );
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  redirect(`/admin/ayarlar?b=iletisim&${error ? 'hata=1' : 'iletisimok=1'}`);
}

export async function saveCompany(formData) {
  const { supabase } = await admin();
  const value = {};
  for (const k of ['name', 'representative', 'address', 'tax_office', 'tax_no', 'mersis', 'trade_register', 'tursab_no', 'health_licence', 'eu_rep']) {
    value[k] = t(formData.get(k), 240) || null;
  }
  const { error } = await supabase.from('site_settings').upsert({ key: 'company', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  redirect(`/admin/ayarlar?b=yasal&${error ? 'hata=1' : 'yasalok=1'}`);
}
