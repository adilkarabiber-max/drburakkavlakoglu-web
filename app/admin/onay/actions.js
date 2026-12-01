'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

async function staff() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !['admin', 'developer', 'editor'].includes(p.role)) redirect('/admin');
  return supabase;
}

const AUTO_TX = ['de', 'sq', 'fr', 'ru', 'ar'];
const okId = (v) => /^[0-9a-f-]{36}$/i.test(String(v || ''));

export async function approvePost(formData) {
  const supabase = await staff();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const { data: p } = await supabase.from('blog_posts').select('locale, slug, published_at, translation_of').eq('id', id).maybeSingle();
  if (!p) redirect('/admin/onay');
  const now = new Date().toISOString();
  const upd = { status: 'published', published_at: p.published_at || now, review_status: 'none', review_note: null, updated_at: now };
  // Approved Turkish originals are queued for the other site languages (done by the daily Claude run).
  if (p.locale === 'tr' && !p.translation_of) Object.assign(upd, { translation_status: 'requested', translation_targets: AUTO_TX, translation_requested_at: now });
  await supabase.from('blog_posts').update(upd).eq('id', id);
  revalidateTag('blog');
  revalidatePath(`/${p.locale}/blog`);
  revalidatePath(`/${p.locale}/blog/${p.slug}`);
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin/onay');
  revalidatePath('/admin/blog');
  redirect(`/admin/onay?ok=${p.locale === 'tr' && !p.translation_of ? 'onay-tx' : 'onay'}`);
}

export async function requestChanges(formData) {
  const supabase = await staff();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const note = String(formData.get('note') || '').trim().slice(0, 2000);
  await supabase.from('blog_posts').update({ review_status: 'changes', review_note: note || 'Düzeltme istendi.', updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/admin/onay');
  revalidatePath('/admin/blog');
  redirect('/admin/onay?ok=duzelt');
}

const IMG = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_IMG = 5 * 1024 * 1024;

export async function changeCover(formData) {
  const supabase = await staff();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const file = formData.get('cover');
  if (!file || typeof file !== 'object' || !file.size) redirect('/admin/onay?hata=gorsel');
  const ext = IMG[file.type];
  if (!ext) redirect('/admin/onay?hata=gorsel');
  if (file.size > MAX_IMG) redirect('/admin/onay?hata=boyut');
  const { data: p } = await supabase.from('blog_posts').select('locale, slug').eq('id', id).maybeSingle();
  if (!p) redirect('/admin/onay');
  const path = `${p.locale}/${p.slug}-${Date.now().toString(36)}.${ext}`;
  const { error } = await supabase.storage.from('blog').upload(path, file, { contentType: file.type, upsert: false });
  if (error) redirect('/admin/onay?hata=yukleme');
  const url = supabase.storage.from('blog').getPublicUrl(path).data.publicUrl;
  await supabase.from('blog_posts').update({ cover_url: url, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/admin/onay');
  revalidatePath('/admin/blog');
  redirect('/admin/onay?ok=gorsel');
}

export async function rejectPost(formData) {
  const supabase = await staff();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const note = String(formData.get('note') || '').trim().slice(0, 2000);
  await supabase.from('blog_posts').update({ review_status: 'rejected', review_note: note || 'Reddedildi.', status: 'draft', updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/admin/onay');
  revalidatePath('/admin/blog');
  redirect('/admin/onay?ok=red');
}
