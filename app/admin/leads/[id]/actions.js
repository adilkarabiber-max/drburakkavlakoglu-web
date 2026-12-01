'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { STATUS_KEYS } from '@/lib/admin';

const ACTIVITY_TYPES = ['note', 'call', 'whatsapp', 'email'];
const UUID = /^[0-9a-f-]{36}$/i;

async function session() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');
  return { supabase, user };
}

export async function updateStatus(formData) {
  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || '');
  if (!UUID.test(id) || !STATUS_KEYS.includes(status)) return;
  const { supabase } = await session();
  await supabase.from('leads').update({ status }).eq('id', id);
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath('/admin/leads');
}

export async function assignToMe(formData) {
  const id = String(formData.get('id') || '');
  if (!UUID.test(id)) return;
  const { supabase, user } = await session();
  await supabase.from('leads').update({ assigned_to: user.id }).eq('id', id);
  revalidatePath(`/admin/leads/${id}`);
}

export async function addActivity(formData) {
  const id = String(formData.get('id') || '');
  const type = String(formData.get('type') || 'note');
  const body = String(formData.get('body') || '').trim().slice(0, 4000);
  if (!UUID.test(id) || !ACTIVITY_TYPES.includes(type) || !body) return;
  const { supabase, user } = await session();
  await supabase.from('lead_activities').insert({ lead_id: id, author_id: user.id, type, body });
  if (type !== 'note') {
    await supabase.from('leads').update({ last_contact_at: new Date().toISOString() }).eq('id', id);
  }
  revalidatePath(`/admin/leads/${id}`);
}

// Permanently delete a patient record (developer role only): record, activities, offers, files and uploads.
export async function deleteLead(formData) {
  const { redirect } = await import('next/navigation');
  const { createAdminClient } = await import('@/lib/supabase/admin');
  const { userCanDelete } = await import('@/lib/roles-server');
  const supabase = await createClient();
  const id = String(formData.get('id') || '');
  if (!UUID.test(id)) redirect('/admin/crm');
  if (formData.get('confirm') !== 'SIL') redirect(`/admin/leads/${id}?hata=onay`);
  if (!(await userCanDelete(supabase))) redirect(`/admin/leads/${id}?hata=yetki`);
  const admin = createAdminClient();
  const { data: lead } = await admin.from('leads').select('details').eq('id', id).maybeSingle();
  const { data: files } = await admin.from('lead_files').select('storage_path').eq('lead_id', id);
  const paths = [
    ...(Array.isArray(lead?.details?.files) ? lead.details.files.map((f) => f?.path) : []),
    ...(files || []).map((f) => f.storage_path),
  ].filter((p) => typeof p === 'string' && p);
  if (paths.length) await admin.storage.from('lead-files').remove(paths).catch(() => null);
  const { error } = await admin.from('leads').delete().eq('id', id);
  if (error) redirect(`/admin/leads/${id}?hata=sil`);
  revalidatePath('/admin/leads');
  revalidatePath('/admin/crm');
  revalidatePath('/admin');
  redirect('/admin/leads?silindi=1');
}
