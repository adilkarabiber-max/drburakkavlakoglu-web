'use server';

import { userCanDelete } from '@/lib/roles-server';
import { isAdmin } from '@/lib/roles';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { STATUS_KEYS, CAT_LABEL } from '@/lib/admin';
import { SOURCES } from '@/lib/crm';
import { DIAL, COUNTRY_CODES } from '@/lib/i18n';
import { loadStages, cleanStages, stageOf, stagesFrom } from '@/lib/crm-stages';

const UUID = /^[0-9a-f-]{36}$/i;
const str = (v, n) => {
  const s = String(v ?? '').trim();
  return s ? s.slice(0, n) : null;
};

// <input type="datetime-local"> sends Istanbul wall-clock time (UTC+3, no DST)
const toIso = (v) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v || '') ? new Date(`${v}:00+03:00`).toISOString() : null);

async function crm() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  return { supabase, user };
}

// Drag & drop / quick stage change from the board (and the stage picker on the lead page)
export async function moveLead(id, stageKey) {
  if (!UUID.test(String(id))) return { ok: false };
  const { supabase } = await crm();
  const stage = (await loadStages(supabase)).find((s) => s.key === stageKey);
  if (!stage) return { ok: false };
  const { error } = await supabase.from('leads').update({ stage: stage.key, status: stage.base }).eq('id', id);
  revalidatePath('/admin/crm');
  revalidatePath('/admin/leads');
  revalidatePath(`/admin/leads/${id}`);
  return { ok: !error };
}

export async function moveLeadForm(formData) {
  await moveLead(String(formData.get('id') || ''), String(formData.get('stage') || ''));
}

// Call / WhatsApp buttons: log the contact automatically
export async function logContact(id, kind) {
  if (!UUID.test(String(id)) || !['call', 'whatsapp'].includes(kind)) return { ok: false };
  const { supabase, user } = await crm();
  const body = kind === 'call' ? 'Telefonla arandı.' : 'WhatsApp’tan yazıldı.';
  const { error } = await supabase.from('lead_activities').insert({ lead_id: id, author_id: user.id, type: kind, body, meta: { auto: true } });
  await supabase.from('leads').update({ last_contact_at: new Date().toISOString() }).eq('id', id);
  revalidatePath(`/admin/leads/${id}`);
  return { ok: !error };
}

// Stage editor (admins). Leads in removed stages move to the chosen stage.
export async function saveStages(formData) {
  const { supabase, user } = await crm();
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) redirect('/admin/crm');
  let next;
  let moves = {};
  try {
    next = cleanStages(JSON.parse(String(formData.get('stages') || '[]')));
    moves = JSON.parse(String(formData.get('moves') || '{}')) || {};
  } catch {
    next = null;
  }
  if (!next) redirect('/admin/crm/asamalar?hata=1');
  const { data: row } = await supabase.from('site_settings').select('value').eq('key', 'crm_stages').maybeSingle();
  const prev = stagesFrom(row?.value);
  const removed = prev.filter((s) => !next.some((n) => n.key === s.key)).map((s) => s.key);
  if (removed.length && !(await userCanDelete(supabase))) redirect('/admin/crm/asamalar?hata=yetki');
  // leads whose base status changed with their stage also follow
  const changedBase = next.filter((n) => prev.some((o) => o.key === n.key && o.base !== n.base));

  if (removed.length || changedBase.length) {
    const { data: leads } = await supabase.from('leads').select('id, stage, status').limit(10000);
    const groups = {};
    (leads || []).forEach((l) => {
      const cur = stageOf(l, prev);
      let target = null;
      if (removed.includes(cur)) target = next.find((n) => n.key === moves[cur]) || next[0];
      else if (changedBase.some((c) => c.key === cur)) target = next.find((n) => n.key === cur);
      if (!target) return;
      (groups[target.key] = groups[target.key] || { target, ids: [] }).ids.push(l.id);
    });
    for (const { target, ids } of Object.values(groups)) {
      for (let i = 0; i < ids.length; i += 200) {
        await supabase.from('leads').update({ stage: target.key, status: target.base }).in('id', ids.slice(i, i + 200));
      }
    }
  }
  const { error } = await supabase.from('site_settings').upsert({ key: 'crm_stages', value: { stages: next }, is_public: false, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  revalidatePath('/admin/crm');
  revalidatePath('/admin/leads');
  redirect(`/admin/crm/asamalar?${error ? 'hata=1' : 'ok=1'}`);
}

export async function createLead(formData) {
  const { supabase, user } = await crm();
  const back = (e) => redirect(`/admin/crm/yeni?hata=${e}`);

  const full_name = str(formData.get('full_name'), 120);
  const cc = String(formData.get('phone_country') || '');
  const digits = String(formData.get('phone') || '').replace(/\D/g, '').replace(/^0+/, '');
  const email = str(formData.get('email'), 200);
  const locale = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'].includes(formData.get('locale')) ? formData.get('locale') : 'tr';
  const cat = Object.keys(CAT_LABEL).includes(formData.get('category')) ? formData.get('category') : null;
  const channel = SOURCES[formData.get('channel')] ? formData.get('channel') : 'other';
  const stages = await loadStages(supabase);
  const stage = stages.find((x) => x.key === formData.get('status')) || stages[0];
  const status = stage.base;
  const assigned = UUID.test(String(formData.get('assigned_to') || '')) ? formData.get('assigned_to') : null;
  const residence = /^[A-Z]{2}$/.test(String(formData.get('residence_country') || '')) ? formData.get('residence_country') : undefined;

  if (!full_name || full_name.length < 2) back('isim');
  if (!COUNTRY_CODES.includes(cc)) back('telefon');
  const e164 = `${DIAL[cc]}${digits}`;
  if (!/^\+[1-9][0-9]{6,14}$/.test(e164)) back('telefon');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back('eposta');
  if (formData.get('consent') !== 'on') back('onay');

  let category_id = null;
  if (cat) {
    const { data } = await supabase.from('treatment_categories').select('id').eq('key', cat).maybeSingle();
    category_id = data?.id || null;
  }
  const note = str(formData.get('note'), 2000);
  const nextAt = str(formData.get('next_action_at'), 30);
  const tDate = str(formData.get('treatment_date'), 10);

  const { data: lead, error } = await supabase
    .from('leads')
    .insert({
      locale,
      full_name,
      phone_country: cc,
      phone_e164: e164,
      whatsapp: formData.get('whatsapp') === 'on',
      email,
      category_id,
      status,
      stage: stage.key,
      assigned_to: assigned,
      details: JSON.parse(JSON.stringify({
        treatment_choice: str(formData.get('treatment_choice'), 80) || undefined,
        residence_country: residence,
        marketing_consent: formData.get('marketing') === 'on' ? true : undefined,
        note: note || undefined,
      })),
      source: { channel, manual: true, created_by: user.email, referrer: str(formData.get('referrer'), 120) || undefined },
      consent_health_data: true,
      consent_text_version: `manual-${channel}`,
      next_action_at: toIso(nextAt),
      next_action: str(formData.get('next_action'), 200),
      treatment_date: /^\d{4}-\d{2}-\d{2}$/.test(tDate || '') ? tDate : null,
    })
    .select('id')
    .single();
  if (error || !lead) back('kayit');
  await supabase.from('lead_activities').insert({ lead_id: lead.id, author_id: user.id, type: 'note', body: `Hasta CRM'e manuel eklendi (kaynak: ${SOURCES[channel]}).` });
  revalidatePath('/admin/crm');
  redirect(`/admin/leads/${lead.id}?yeni=1`);
}

export async function updateCrm(formData) {
  const id = String(formData.get('id') || '');
  if (!UUID.test(id)) return;
  const { supabase } = await crm();
  const nextAt = str(formData.get('next_action_at'), 30);
  const tDate = str(formData.get('treatment_date'), 10);
  const assigned = String(formData.get('assigned_to') || '');
  const channel = String(formData.get('channel') || '');
  const patch = {
    next_action_at: toIso(nextAt),
    next_action: str(formData.get('next_action'), 200),
    treatment_date: /^\d{4}-\d{2}-\d{2}$/.test(tDate || '') ? tDate : null,
    assigned_to: UUID.test(assigned) ? assigned : null,
  };
  if (SOURCES[channel]) {
    const { data: cur } = await supabase.from('leads').select('source').eq('id', id).maybeSingle();
    patch.source = { ...(cur?.source || {}), channel };
  }
  await supabase.from('leads').update(patch).eq('id', id);
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath('/admin/crm');
}
