'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/roles';
import { DIAL, COUNTRY_CODES } from '@/lib/i18n';
import { loadStages } from '@/lib/crm-stages';
import { CAT_LABEL } from '@/lib/admin';

const UUID = /^[0-9a-f-]{36}$/i;
const back = (id, q = '') => redirect(`/admin/canli-destek?t=${id}${q ? `&${q}` : ''}`);

async function staff() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !(isAdmin(p.role) || p.role === 'coordinator')) redirect('/admin');
  return { supabase, user };
}

export async function sendReply(formData) {
  const id = String(formData.get('id') || '');
  const body = String(formData.get('body') || '').trim().slice(0, 2000);
  if (!UUID.test(id)) redirect('/admin/canli-destek');
  if (!body) back(id);
  const { supabase, user } = await staff();
  const { error } = await supabase.from('chat_messages').insert({ thread_id: id, sender: 'staff', staff_id: user.id, body });
  revalidatePath('/admin/canli-destek');
  back(id, error ? 'hata=1' : '');
}

export async function setThreadStatus(formData) {
  const id = String(formData.get('id') || '');
  if (!UUID.test(id)) redirect('/admin/canli-destek');
  const { supabase } = await staff();
  await supabase.from('chat_threads').update({ status: formData.get('to') === 'open' ? 'open' : 'closed', unread_staff: 0 }).eq('id', id);
  revalidatePath('/admin/canli-destek');
  back(id);
}

// "+49 151…", "0049…", "0151…" → E.164; national numbers use the visitor's language as a hint
function toE164(raw, locale) {
  let s = String(raw || '').trim().replace(/[^\d+]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  if (!s.startsWith('+')) {
    const dial = locale === 'tr' ? '+90' : locale === 'de' ? '+49' : null;
    if (!dial) return null;
    s = dial + s.replace(/^0+/, '');
  }
  if (!/^\+[1-9][0-9]{6,14}$/.test(s)) return null;
  const cc = COUNTRY_CODES.filter((c) => s.startsWith(DIAL[c])).sort((a, b) => DIAL[b].length - DIAL[a].length)[0];
  return cc ? { e164: s, cc } : null;
}

export async function toLead(formData) {
  const id = String(formData.get('id') || '');
  if (!UUID.test(id)) redirect('/admin/canli-destek');
  const { supabase, user } = await staff();
  const { data: t } = await supabase.from('chat_threads').select('*').eq('id', id).maybeSingle();
  if (!t) redirect('/admin/canli-destek');
  if (t.lead_id) redirect(`/admin/leads/${t.lead_id}`);
  const ph = toE164(t.contact, t.locale);
  if (!ph) back(id, 'hata=telefon');
  const { data: msgs } = await supabase.from('chat_messages').select('sender, body').eq('thread_id', id).order('id').limit(50);
  const first = msgs?.find((m) => m.sender === 'visitor')?.body || '';
  const topic = (first.match(/^(?:Thema|Konu|Topic): (.+)$/m) || [])[1] || '';
  const catKey = Object.entries(CAT_LABEL).find(([, v]) => v.toLowerCase() === topic.toLowerCase())?.[0];
  let category_id = null;
  if (catKey) {
    const { data } = await supabase.from('treatment_categories').select('id').eq('key', catKey).maybeSingle();
    category_id = data?.id || null;
  }
  const stages = await loadStages(supabase);
  const { data: lead, error } = await supabase.from('leads').insert({
    locale: t.locale,
    full_name: (t.name || 'Canlı destek').slice(0, 120),
    phone_country: ph.cc,
    phone_e164: ph.e164,
    whatsapp: true,
    category_id,
    status: stages[0].base,
    stage: stages[0].key,
    details: { treatment_choice: topic || undefined, residence_country: t.country || undefined, note: (msgs || []).filter((m) => m.sender === 'visitor').map((m) => m.body).join('\n\n').slice(0, 2000) },
    source: { channel: 'chat', manual: true, created_by: user.email, page: t.page || undefined },
    consent_health_data: true,
    consent_text_version: 'live-chat-consent',
  }).select('id').single();
  if (error || !lead) back(id, 'hata=crm');
  await supabase.from('chat_threads').update({ lead_id: lead.id }).eq('id', id);
  await supabase.from('lead_activities').insert({ lead_id: lead.id, author_id: user.id, type: 'note', body: 'Canlı destek görüşmesinden CRM’e aktarıldı.' });
  revalidatePath('/admin/canli-destek');
  redirect(`/admin/leads/${lead.id}?yeni=1`);
}
