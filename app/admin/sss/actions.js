'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const LOCALES = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];
const okId = (v) => /^[0-9a-f-]{36}$/i.test(String(v || ''));
const txt = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, n);

async function editor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !['admin', 'developer', 'editor'].includes(p.role)) redirect('/admin');
  return supabase;
}

function refresh() {
  revalidateTag('faq');
  revalidatePath('/admin/sss');
  revalidatePath('/admin/onay');
  revalidatePath('/', 'layout');
}

const back = (to, q) => redirect(`${to || '/admin/sss'}${to?.includes('?') ? '&' : '?'}${q}`);

export async function saveFaq(formData) {
  const supabase = await editor();
  const id = String(formData.get('id') || '');
  const to = String(formData.get('back') || '/admin/sss');
  const intent = String(formData.get('intent') || 'save');
  const question = txt(formData.get('question'), 300);
  const answer = txt(formData.get('answer'), 4000);
  if (question.length < 3 || answer.length < 3) back(to, 'hata=bos');
  const locale = LOCALES.includes(String(formData.get('locale'))) ? String(formData.get('locale')) : 'tr';
  const row = {
    question,
    answer,
    topic: txt(formData.get('topic'), 60) || null,
    sort: Number.parseInt(formData.get('sort'), 10) || 100,
    updated_at: new Date().toISOString(),
  };
  let prev = null;
  if (okId(id)) {
    const { data } = await supabase.from('faq_items').select('locale, status, translation_of, translation_status').eq('id', id).maybeSingle();
    prev = data;
  } else {
    row.locale = locale;
  }
  const loc = prev?.locale || locale;
  if (intent === 'publish') {
    Object.assign(row, { status: 'published', review_status: 'none', review_note: null });
    if (loc === 'tr' && !prev?.translation_of && prev?.status !== 'published') row.translation_status = 'requested';
  } else if (intent === 'review') {
    row.review_status = 'doctor';
  } else if (intent === 'unpublish') {
    row.status = 'draft';
  }
  if (okId(id)) await supabase.from('faq_items').update(row).eq('id', id);
  else await supabase.from('faq_items').insert({ status: 'draft', ...row });
  refresh();
  back(to, `ok=${intent}`);
}

export async function deleteFaq(formData) {
  const supabase = await editor();
  const id = String(formData.get('id') || '');
  if (okId(id)) await supabase.from('faq_items').delete().eq('id', id);
  refresh();
  redirect('/admin/sss?ok=sil');
}

export async function approveFaq(formData) {
  const supabase = await editor();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const { data: p } = await supabase.from('faq_items').select('locale, translation_of').eq('id', id).maybeSingle();
  const upd = { status: 'published', review_status: 'none', review_note: null, updated_at: new Date().toISOString() };
  if (p?.locale === 'tr' && !p.translation_of) upd.translation_status = 'requested';
  await supabase.from('faq_items').update(upd).eq('id', id);
  refresh();
  redirect('/admin/onay?ok=sss');
}

export async function approveAllFaq() {
  const supabase = await editor();
  const now = new Date().toISOString();
  await supabase.from('faq_items').update({ status: 'published', review_status: 'none', review_note: null, updated_at: now, translation_status: 'requested' }).eq('review_status', 'doctor').eq('locale', 'tr').is('translation_of', null);
  await supabase.from('faq_items').update({ status: 'published', review_status: 'none', review_note: null, updated_at: now }).eq('review_status', 'doctor');
  refresh();
  redirect('/admin/onay?ok=sss-hepsi');
}

export async function changeFaq(formData) {
  const supabase = await editor();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  const note = txt(formData.get('note'), 2000) || 'Düzeltme istendi.';
  await supabase.from('faq_items').update({ review_status: 'changes', review_note: note, updated_at: new Date().toISOString() }).eq('id', id);
  refresh();
  redirect('/admin/onay?ok=duzelt');
}

export async function rejectFaq(formData) {
  const supabase = await editor();
  const id = String(formData.get('id') || '');
  if (!okId(id)) redirect('/admin/onay');
  await supabase.from('faq_items').update({ review_status: 'rejected', status: 'draft', updated_at: new Date().toISOString() }).eq('id', id);
  refresh();
  redirect('/admin/onay?ok=red');
}
