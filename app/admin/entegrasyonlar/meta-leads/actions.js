'use server';

import { isAdmin, canDelete } from '@/lib/roles';
import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getStaff } from '@/lib/admin';

export async function rotateSheetToken() {
  const { supabase, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) redirect('/admin');
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'meta_sheet').maybeSingle();
  const value = { ...(data?.value || {}), token: randomBytes(24).toString('hex') };
  const { error } = await supabase.from('site_settings').update({ value }).eq('key', 'meta_sheet');
  revalidatePath('/admin/entegrasyonlar/meta-leads');
  redirect(`/admin/entegrasyonlar/meta-leads?${error ? 'hata=1' : 'yeni=1'}`);
}

const TARGETS = ['auto', 'full_name', 'first_name', 'last_name', 'phone', 'email', 'treatment', 'period', 'country', 'note', 'consent', 'question', 'ignore'];
// Same key normalisation as the sheet-import edge function
const norm = (k) => String(k || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// Column mapping for Sheets rows: which sheet column goes to which CRM field
export async function saveSheetMap(formData) {
  const { supabase, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) redirect('/admin');
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'meta_sheet_map').maybeSingle();
  const old = data?.value?.fields || {};
  const fields = {};
  const keys = formData.getAll('k').map(String);
  keys.forEach((k, i) => {
    if (!k || k !== norm(k) || fields[k]) return;
    const to = String(formData.get(`to_${i}`) || 'auto');
    const title = String(formData.get(`title_${i}`) || '').trim().slice(0, 120);
    const label = String(formData.get(`label_${i}`) || old[k]?.label || k).slice(0, 200);
    const manual = Boolean(old[k]?.manual);
    if (canDelete(profile.role) && formData.get(`del_${i}`) === 'on' && manual) return;
    fields[k] = { label, to: TARGETS.includes(to) ? to : 'auto', ...(title ? { title } : {}), ...(manual ? { manual: true } : {}) };
  });
  // Admins cannot drop entries: keep anything not submitted
  Object.entries(old).forEach(([k, v]) => { if (!fields[k] && !(canDelete(profile.role) && keys.includes(k))) fields[k] = v; });
  const add = String(formData.get('new_col') || '').trim().slice(0, 200);
  const nk = norm(add);
  if (nk && !fields[nk]) {
    const to = String(formData.get('new_to') || 'question');
    fields[nk] = { label: add, to: TARGETS.includes(to) ? to : 'question', manual: true };
  }
  const { error } = await supabase.from('site_settings').upsert({ key: 'meta_sheet_map', value: { fields }, is_public: false });
  revalidatePath('/admin/entegrasyonlar/meta-leads');
  redirect(`/admin/entegrasyonlar/meta-leads?${error ? 'hata=esleme' : 'eslesme=1'}#esleme`);
}
