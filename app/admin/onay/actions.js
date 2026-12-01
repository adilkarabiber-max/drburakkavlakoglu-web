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

const okId = (v) => /^[0-9a-f-]{36}$/i.test(String(v || ''));

export async function approvePost(formData) {
  const supabase = await staff();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const { data: p } = await supabase.from('blog_posts').select('locale, slug, published_at').eq('id', id).maybeSingle();
  if (!p) redirect('/admin/onay');
  await supabase.from('blog_posts').update({ status: 'published', published_at: p.published_at || new Date().toISOString(), review_status: 'none', review_note: null, updated_at: new Date().toISOString() }).eq('id', id);
  revalidateTag('blog');
  revalidatePath(`/${p.locale}/blog`);
  revalidatePath(`/${p.locale}/blog/${p.slug}`);
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin/onay');
  revalidatePath('/admin/blog');
  redirect('/admin/onay?ok=onay');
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
