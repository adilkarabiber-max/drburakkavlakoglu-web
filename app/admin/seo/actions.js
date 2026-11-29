'use server';

import { userCanDelete } from '@/lib/roles-server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { seoPages } from '@/lib/seo';
import { seedGroups, splitByPurpose, KW_LOCATIONS, KW_LANG, KW_PURPOSE } from '@/lib/seo-keywords';

async function seoUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !['admin', 'developer', 'editor'].includes(p.role)) redirect('/admin');
  return { supabase };
}

async function readSeo(supabase) {
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'seo').maybeSingle();
  return data?.value || {};
}

async function writeSeo(supabase, value) {
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'seo', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/sitemap.xml');
  revalidatePath('/robots.txt');
  return !error;
}

const PATHS = new Set(seoPages().map((p) => p.path));
const txt = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

export async function savePageSeo(formData) {
  const path = String(formData.get('path') || '');
  if (!PATHS.has(path)) redirect('/admin/seo');
  const { supabase } = await seoUser();
  const seo = await readSeo(supabase);
  const pages = { ...(seo.pages || {}) };
  const entry = { title: txt(formData.get('title'), 120), description: txt(formData.get('description'), 320), noindex: formData.get('noindex') === 'on' };
  if (formData.get('reset') === '1' || (!entry.title && !entry.description && !entry.noindex)) delete pages[path];
  else pages[path] = entry;
  const ok = await writeSeo(supabase, { ...seo, pages });
  redirect(`/admin/seo/sayfa?p=${encodeURIComponent(path)}&${ok ? 'ok=1' : 'hata=1'}`);
}

export async function saveGlobalSeo(formData) {
  const { supabase } = await seoUser();
  const seo = await readSeo(supabase);
  const ok = await writeSeo(supabase, { ...seo, noindex_all: formData.get('noindex_all') === 'on' });
  redirect(`/admin/seo?sekme=genel&${ok ? 'ok=1' : 'hata=1'}`);
}

const normPath = (v) => {
  let s = String(v || '').trim();
  try {
    if (/^https?:\/\//i.test(s)) s = new URL(s).pathname + (new URL(s).search || '');
  } catch {}
  if (!s.startsWith('/')) s = `/${s}`;
  return s.slice(0, 300);
};

export async function addRedirect(formData) {
  const { supabase } = await seoUser();
  const source_path = normPath(formData.get('source'));
  const code = Number(formData.get('status_code')) === 410 ? 410 : Number(formData.get('status_code')) === 302 ? 302 : 301;
  const target_path = code === 410 ? null : normPath(formData.get('target'));
  if (source_path.length < 2 || /^\/(de|tr|en|es|admin|api)(\/|$)/.test(source_path)) redirect('/admin/seo?sekme=yonlendirme&hata=kaynak');
  if (code !== 410 && (!target_path || target_path === source_path)) redirect('/admin/seo?sekme=yonlendirme&hata=hedef');
  const { error } = await supabase.from('redirects').insert({ source_path, target_path, status_code: code, notes: txt(formData.get('notes'), 200) || null });
  redirect(`/admin/seo?sekme=yonlendirme&${error ? 'hata=kayit' : 'ok=1'}`);
}

export async function toggleRedirect(formData) {
  const { supabase } = await seoUser();
  const id = String(formData.get('id') || '');
  await supabase.from('redirects').update({ is_active: formData.get('active') === '1' }).eq('id', id);
  revalidatePath('/admin/seo');
  redirect('/admin/seo?sekme=yonlendirme');
}

export async function deleteRedirect(formData) {
  const { supabase } = await seoUser();
  if (!(await userCanDelete(supabase))) redirect('/admin/seo?sekme=yonlendirme');
  await supabase.from('redirects').delete().eq('id', String(formData.get('id') || ''));
  redirect('/admin/seo?sekme=yonlendirme');
}

// ---- Keyword groups ----

async function readKw(supabase) {
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'seo_keywords').maybeSingle();
  return Array.isArray(data?.value?.groups) ? splitByPurpose(data.value.groups) : seedGroups();
}
async function writeKw(supabase, groups) {
  const { error } = await supabase.from('site_settings').upsert({ key: 'seo_keywords', value: { groups }, is_public: false, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidatePath('/admin/seo');
  return !error;
}

export async function saveKeywordGroup(formData) {
  const { supabase } = await seoUser();
  const groups = await readKw(supabase);
  let id = String(formData.get('id') || '').replace(/[^\w-]/g, '').slice(0, 60);
  const isNew = !id;
  if (isNew) id = `g-${Date.now().toString(36)}`;
  const locale = KW_LANG[formData.get('locale')] ? formData.get('locale') : 'de';
  const location = KW_LOCATIONS[formData.get('location')] ? formData.get('location') : 'genel';
  const target = PATHS.has(String(formData.get('target'))) ? String(formData.get('target')) : `/${locale}`;
  const keywords = [...new Set(String(formData.get('keywords') || '').split(/\n|,/).map((k) => txt(k, 80)).filter(Boolean))].slice(0, 60);
  const purpose = KW_PURPOSE[formData.get('purpose')] ? formData.get('purpose') : 'seo';
  const g = { id, name: txt(formData.get('name'), 80) || 'Yeni grup', locale, location, category: txt(formData.get('category'), 20), target, keywords, note: txt(formData.get('note'), 300), purpose };
  const next = isNew ? [...groups, g] : groups.map((x) => (x.id === id ? g : x));
  const ok = await writeKw(supabase, next);
  redirect(`/admin/seo?sekme=${purpose === 'ads' ? 'reklam' : 'kelimeler'}&${ok ? 'ok=1' : 'hata=1'}#${id}`);
}

export async function deleteKeywordGroup(formData) {
  const { supabase } = await seoUser();
  if (!(await userCanDelete(supabase))) redirect('/admin/seo?sekme=kelimeler');
  const id = String(formData.get('id') || '');
  const groups = await readKw(supabase);
  await writeKw(supabase, groups.filter((g) => g.id !== id));
  redirect(`/admin/seo?sekme=${formData.get('back') === 'reklam' ? 'reklam' : 'kelimeler'}`);
}

export async function seedKeywordGroups(formData) {
  const { supabase } = await seoUser();
  const groups = await readKw(supabase);
  const have = new Set(groups.map((g) => g.id));
  const add = seedGroups().filter((g) => !have.has(g.id));
  const ok = await writeKw(supabase, [...groups, ...add]);
  redirect(`/admin/seo?sekme=${formData?.get?.('back') === 'reklam' ? 'reklam' : 'kelimeler'}&${ok ? `eklendi=${add.length}` : 'hata=1'}`);
}
