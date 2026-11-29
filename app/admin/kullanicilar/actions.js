'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAdmin, canDelete } from '@/lib/roles';

const ROLES = ['developer', 'admin', 'coordinator', 'editor'];
const UUID = /^[0-9a-f-]{36}$/i;
const USERNAME = /^[a-z0-9][a-z0-9._-]{2,29}$/;
const back = (q) => redirect(`/admin/kullanicilar?${q}`);

async function admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !isAdmin(p.role)) redirect('/admin');
  return { supabase, user, role: p.role };
}

// New staff account with username + password (no e-mail). The password is typed by the person creating the account.
export async function createUser(formData) {
  const username = String(formData.get('username') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const full_name = String(formData.get('full_name') || '').trim().slice(0, 120);
  const role = String(formData.get('role') || '');
  if (!USERNAME.test(username)) back('hata=kadi');
  if (password.length < 8) back('hata=sifre');
  if (!ROLES.includes(role)) back('hata=bicim');
  const { supabase, role: myRole } = await admin();
  if (role === 'developer' && !canDelete(myRole)) back('hata=gelistirici');
  const { error } = await supabase.rpc('create_staff_user', { p_username: username, p_password: password, p_full_name: full_name, p_role: role });
  if (error) back(/kullanıl/.test(error.message) ? 'hata=var' : 'hata=kayit');
  revalidatePath('/admin/kullanicilar');
  back(`eklendi=${encodeURIComponent(username)}`);
}

export async function updateUser(formData) {
  const id = String(formData.get('id') || '');
  const role = String(formData.get('role') || '');
  const active = formData.get('is_active') === 'on';
  if (!UUID.test(id) || !ROLES.includes(role)) return;
  const { supabase, user, role: myRole } = await admin();
  if (id === user.id) back('hata=kendi');
  const { data: target } = await supabase.from('profiles').select('role, is_active').eq('id', id).maybeSingle();
  if (!canDelete(myRole)) {
    if (target?.role === 'developer' || role === 'developer') back('hata=gelistirici');
    if (target?.is_active && !active) back('hata=pasif');
  }
  const { error } = await supabase.from('profiles').update({ role, is_active: active }).eq('id', id);
  revalidatePath('/admin/kullanicilar');
  back(error ? 'hata=kayit' : 'ok=1');
}

// Web geliştirici: set a new password for someone (e.g. forgotten password)
export async function resetPassword(formData) {
  const id = String(formData.get('id') || '');
  const password = String(formData.get('password') || '');
  if (!UUID.test(id)) return;
  if (password.length < 8) back('hata=sifre');
  const { supabase, role: myRole } = await admin();
  if (!canDelete(myRole)) back('hata=gelistirici');
  const { error } = await supabase.rpc('set_staff_password', { p_user: id, p_password: password });
  back(error ? 'hata=kayit' : 'sifre=1');
}
