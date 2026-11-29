// Public site settings from Supabase (contact, stats, social, licences, reviews).
// Editable later in the admin panel; sections stay hidden while a value is empty.
export async function getSettings() {
  // Public values (safe to ship); used when a Vercel project lacks the env vars
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const empty = { contact: {}, stats: { items: [] }, social: {}, licences: {}, reviews: {} };
  if (!url || !key) return empty;
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?select=key,value&is_public=eq.true&order=key`, {
      headers: { apikey: key },
      next: { revalidate: 60, tags: ["site_settings"] },
    });
    if (!res.ok) return empty;
    const rows = await res.json();
    const out = { ...empty };
    rows.forEach((r) => {
      out[r.key] = r.value || {};
    });
    if (!Array.isArray(out.stats.items)) out.stats = { items: [] };
    return out;
  } catch {
    return empty;
  }
}

export function whatsappNumber(settings) {
  const raw = (settings?.contact?.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || '').toString();
  return raw.replace(/\D/g, '');
}

// Logos for the licence/certificate list (same order as dict.certs and home.quality.certs)
export const CERT_LOGOS = ['/logos/saglik-bakanligi.png', '/logos/tursab.png', '/logos/health-turkiye.png'];
export const FOOTER_LOGOS = ['/logos/saglik-bakanligi-en.png', '/logos/tursab.png', '/logos/health-turkiye.png'];

// Review platforms: a rating is shown only when one has been entered in site_settings.reviews;
// a platform with only a profile link is shown as a "read reviews" link.
export function reviewBadges(settings) {
  const r = settings?.reviews || {};
  const num = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
  const url = (v) => (typeof v === 'string' && v.startsWith('https://') ? v : '');
  const out = [];
  const add = (key, name, logo) => {
    const rating = num(r[`${key}_rating`]);
    const link = url(r[`${key}_url`]);
    if (!rating && !link) return;
    out.push({ key, name, logo, rating: rating ? rating.toFixed(1) : null, count: num(r[`${key}_count`]), url: link });
  };
  add('google', 'Google', '/logos/google.png');
  add('trustpilot', 'Trustpilot', '/logos/trustpilot-star.png');
  return out;
}
