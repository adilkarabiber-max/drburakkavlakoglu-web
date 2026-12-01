// Public FAQ items managed in the admin panel (anonymous REST; RLS returns only published rows).
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function listFaq(locale) {
  if (!URL_ || !KEY) return [];
  try {
    const q = `select=question,answer,topic,sort&locale=eq.${encodeURIComponent(locale)}&status=eq.published&order=sort.asc,created_at.asc`;
    const res = await fetch(`${URL_}/rest/v1/faq_items?${q}`, { headers: { apikey: KEY }, next: { revalidate: 300, tags: ['faq'] } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}
