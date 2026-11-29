// Public before/after cases (anonymous REST; RLS only returns published rows).
// Never shown on the German site (HWG §11 bans before/after imagery for aesthetic procedures).
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const BA_LOCALES = ['tr', 'en'];

export async function listCases(locale, limit = 6) {
  if (!BA_LOCALES.includes(locale)) return [];
  try {
    const q = `select=id,category,caption,timeframe,before_url,after_url&published=eq.true&locales=cs.%7B${locale}%7D&order=sort.asc,created_at.desc&limit=${limit}`;
    const res = await fetch(`${URL_}/rest/v1/before_after?${q}`, { headers: { apikey: KEY }, next: { revalidate: 300, tags: ['before-after'] } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}
