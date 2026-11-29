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
    out.google_reviews = await googleReviews();
    return out;
  } catch {
    return empty;
  }
}

// Live Google reviews via the official Places API (needs GOOGLE_PLACES_API_KEY on Vercel).
// Shown with author name/link and Google attribution, cached for 12 hours.
const GOOGLE_PLACE_ID = process.env.GOOGLE_PLACE_ID || 'ChIJ4RCdIYe3yhQRszZoPu9BG1U';
async function googleReviews() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${GOOGLE_PLACE_ID}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      next: { revalidate: 43200, tags: ['google_reviews'] },
    });
    if (!res.ok) return null;
    const j = await res.json();
    const items = (j.reviews || [])
      .map((r) => ({
        source: 'google',
        name: r.authorAttribution?.displayName || '',
        author_url: r.authorAttribution?.uri || '',
        rating: Math.round(Number(r.rating) || 5),
        date: String(r.publishTime || '').slice(0, 7),
        text: String(r.originalText?.text || r.text?.text || '').replace(/\s+/g, ' ').trim(),
      }))
      .filter((r) => r.name && r.text);
    return { rating: j.rating ?? null, count: j.userRatingCount ?? null, url: j.googleMapsUri || '', items };
  } catch {
    return null;
  }
}

export function whatsappNumber(settings) {
  const raw = (settings?.contact?.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || '').toString();
  return raw.replace(/\D/g, '');
}

// Logos for the licence/certificate list (same order as dict.certs and home.quality.certs)
export const CERT_LOGOS = [];
export const FOOTER_LOGOS = [];

// Review platforms: a rating is shown only when one has been entered in site_settings.reviews;
// a platform with only a profile link is shown as a "read reviews" link.
export function reviewBadges(settings) {
  const gr = settings?.google_reviews;
  const r = { ...(settings?.reviews || {}), ...(gr?.rating ? { google_rating: gr.rating, google_count: gr.count } : {}) };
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
