import { isAdmin } from '@/lib/roles';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { groupCustomers, filterCustomers } from '@/lib/audiences';
import { CAT_LABEL } from '@/lib/admin';

// CSV for Google Ads Customer Match / Meta Custom Audiences.
// Only people who gave marketing consent are exported, and only admins can export.
export async function GET(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/admin/login', request.url));
  const { data: profile } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!profile?.is_active || !isAdmin(profile.role)) return new NextResponse('Forbidden', { status: 403 });

  const sp = request.nextUrl.searchParams;
  const kat = Object.keys(CAT_LABEL).includes(sp.get('kat')) ? sp.get('kat') : null;
  const dil = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'].includes(sp.get('dil')) ? sp.get('dil') : null;
  const ulke = /^[A-Z]{2}$/.test(sp.get('ulke') || '') ? sp.get('ulke') : null;

  const { data: leads } = await supabase.from('leads').select('id, full_name, phone_e164, email, locale, status, created_at, details, treatment_categories(key)').limit(10000);
  const rows = filterCustomers(groupCustomers(leads || []), { kat, dil, ulke, izin: true });

  // Quote when needed; neutralise spreadsheet formulas in free-text columns (phone keeps its leading +)
  const esc = (v, free = true) => {
    let s = String(v ?? '');
    if (free && /^[=+\-@]/.test(s)) s = `'${s}`;
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [['Email', 'Phone', 'First Name', 'Last Name', 'Country'].join(',')];
  for (const c of rows) {
    const parts = (c.name || '').trim().split(/\s+/);
    const first = parts.shift() || '';
    const last = parts.join(' ');
    lines.push([esc(c.email), esc(c.phone, false), esc(first), esc(last), esc(c.country === 'OTHER' ? '' : c.country)].join(','));
  }
  const name = `kavlakoglu-kitle${kat ? `-${kat}` : ''}${dil ? `-${dil}` : ''}${ulke ? `-${ulke}` : ''}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse('﻿' + lines.join('\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' },
  });
}
