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
