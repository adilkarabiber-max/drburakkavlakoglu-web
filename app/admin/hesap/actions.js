'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createClient as createPlainClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase/env';

export async function changeOwnPassword(formData) {
  const current = String(formData.get('current') || '');
  const next = String(formData.get('next') || '');
  const again = String(formData.get('again') || '');
  if (next.length < 8) redirect('/admin/hesap?hata=uzunluk');
  if (next !== again) redirect('/admin/hesap?hata=ayni');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const check = createPlainClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: wrong } = await check.auth.signInWithPassword({ email: user.email, password: current });
  await check.auth.signOut({ scope: 'local' }).catch(() => {});
  if (wrong) redirect('/admin/hesap?hata=mevcut');
  const { error } = await supabase.rpc('set_staff_password', { p_user: user.id, p_password: next });
  redirect(error ? '/admin/hesap?hata=kayit' : '/admin/hesap?ok=1');
}
