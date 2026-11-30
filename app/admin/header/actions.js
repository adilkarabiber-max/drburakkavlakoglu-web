'use server';

import { userCanDelete } from '@/lib/roles-server';
import { isAdmin } from '@/lib/roles';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co'}/storage/v1/object/public/site-media/`;
const FOCUS = ['center', 'left', 'right', 'top', 'bottom'];
const own = (u) => typeof u === 'string' && u.startsWith(BASE) && /^hero\/[a-z0-9-]+\.(webp|mp4|webm|jpg)$/.test(u.slice(BASE.length));

export async function saveHero(payload) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekli.' };

  const slides = (Array.isArray(payload?.slides) ? payload.slides : [])
    .filter((s) => own(s?.url))
    .slice(0, 8)
    .map((s) => ({ url: s.url, focus: FOCUS.includes(s.focus) ? s.focus : 'center' }));
  const video_url = own(payload?.video_url) ? payload.video_url : null;

  const { data: cur } = await supabase.from('site_settings').select('value').eq('key', 'hero').maybeSingle();
  const prev = cur?.value || {};
  const dropped = [...(prev.slides || []).map((x) => x?.url), prev.video_url].filter((u) => u && !slides.some((x) => x.url === u) && u !== video_url);
  if (dropped.length && !(await userCanDelete(supabase))) return { ok: false, error: 'Fotoğraf veya video kaldırma yetkisi yalnızca web geliştiricide. Yeni fotoğraf ekleyip sıralamayı değiştirebilirsiniz.' };
  const value = { ...prev, slides, video_url, poster_url: video_url ? slides[0]?.url || null : null };
  const { error } = await supabase.from('site_settings').update({ value }).eq('key', 'hero');
  if (error) return { ok: false, error: 'Kaydedilemedi. Lütfen tekrar deneyin.' };

  // Remove files that are no longer used
  const { data: tmRow } = await supabase.from('site_settings').select('value').eq('key', 'treatment_media').maybeSingle();
  const keep = new Set([...slides.map((s) => s.url), video_url, ...Object.values(tmRow?.value || {})].filter(Boolean));
  const gone = [...(prev.slides || []).map((s) => s?.url), prev.video_url].filter((u) => own(u) && !keep.has(u));
  if (gone.length) await supabase.storage.from('site-media').remove(gone.map((u) => u.slice(BASE.length)));

  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/admin/header');
  return { ok: true };
}

const CATS = ['bariatric', 'metabolic', 'oncologic'];

export async function saveTreatmentMedia(map) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekli.' };

  const value = {};
  CATS.forEach((k) => { if (own(map?.[k])) value[k] = map[k]; });
  const { data: rows } = await supabase.from('site_settings').select('key, value').in('key', ['treatment_media', 'hero']);
  const prev = rows?.find((r) => r.key === 'treatment_media')?.value || {};
  if (Object.keys(prev).some((k) => !value[k]) && !(await userCanDelete(supabase))) return { ok: false, error: 'Görsel kaldırma yetkisi yalnızca web geliştiricide. Görseli değiştirebilirsiniz.' };
  const hero = rows?.find((r) => r.key === 'hero')?.value || {};
  const { error } = await supabase.from('site_settings').upsert({ key: 'treatment_media', value, is_public: true }, { onConflict: 'key' });
  if (error) return { ok: false, error: 'Kaydedilemedi. Lütfen tekrar deneyin.' };

  // Delete replaced photos unless still used somewhere else
  const used = new Set([...Object.values(value), ...(hero.slides || []).map((s) => s?.url), hero.video_url].filter(Boolean));
  const gone = Object.values(prev).filter((u) => own(u) && !used.has(u));
  if (gone.length) await supabase.storage.from('site-media').remove([...new Set(gone)].map((u) => u.slice(BASE.length)));

  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/admin/header');
  return { ok: true };
}

// Patient testimonial videos (home page, reviews section)
const LANGS = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];
const ownVideo = (u) => typeof u === 'string' && ((u.startsWith(BASE) && /^videos\/[a-z0-9-]+\.(mp4|webm)$/.test(u.slice(BASE.length))) || /^\/videos\/[a-z0-9-]+\.mp4$/.test(u));
const ownPoster = (u) => typeof u === 'string' && ((u.startsWith(BASE) && /^videos\/[a-z0-9-]+\.webp$/.test(u.slice(BASE.length))) || /^\/videos\/[a-z0-9-]+\.jpg$/.test(u));

export async function savePatientVideos(payload) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekli.' };

  const items = (Array.isArray(payload?.items) ? payload.items : [])
    .filter((x) => ownVideo(x?.url))
    .slice(0, 12)
    .map((x) => ({
      url: x.url,
      poster: ownPoster(x.poster) ? x.poster : null,
      title: String(x.title || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      locales: (Array.isArray(x.locales) ? x.locales : []).filter((l) => LANGS.includes(l)),
    }));

  const { data: cur } = await supabase.from('site_settings').select('value').eq('key', 'patient_videos').maybeSingle();
  const prev = Array.isArray(cur?.value?.items) ? cur.value.items : [];
  const dropped = prev.filter((x) => !items.some((y) => y.url === x?.url));
  if (dropped.length && !(await userCanDelete(supabase))) return { ok: false, error: 'Video kaldırma yetkisi yalnızca web geliştiricide. Videonun dillerini kapatarak sitede gizleyebilirsiniz.' };

  const { error } = await supabase.from('site_settings').upsert({ key: 'patient_videos', value: { items }, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return { ok: false, error: 'Kaydedilemedi. Lütfen tekrar deneyin.' };

  const gone = dropped.flatMap((x) => [x?.url, x?.poster]).filter((u) => typeof u === 'string' && u.startsWith(BASE) && /^videos\//.test(u.slice(BASE.length)));
  if (gone.length) await supabase.storage.from('site-media').remove(gone.map((u) => u.slice(BASE.length)));

  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/admin/header');
  return { ok: true };
}

// Patient reviews copied from Google / Trustpilot (home + treatment pages)
const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
export async function saveTestimonials(payload) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekli.' };

  const items = (Array.isArray(payload?.items) ? payload.items : [])
    .map((x) => ({
      source: x?.source === 'trustpilot' ? 'trustpilot' : 'google',
      name: clean(x?.name, 60),
      country: clean(x?.country, 40),
      rating: Math.min(5, Math.max(1, Math.round(Number(x?.rating) || 5))),
      date: /^\d{4}-\d{2}$/.test(String(x?.date || '')) ? x.date : '',
      text: clean(x?.text, 900),
      locales: (Array.isArray(x?.locales) ? x.locales : []).filter((l) => LANGS.includes(l)),
    }))
    .filter((x) => x.name && x.text)
    .slice(0, 200);

  const { error } = await supabase.from('site_settings').upsert({ key: 'testimonials', value: { items }, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return { ok: false, error: 'Kaydedilemedi. Lütfen tekrar deneyin.' };
  revalidateTag('site_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/admin/header');
  return { ok: true };
}
