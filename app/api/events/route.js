import { NextResponse } from 'next/server';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase/env';
import { classify } from '@/lib/traffic';

// First-party, cookieless event counter. Location comes from Vercel's edge (country/region/city);
// visitors are counted with a daily-rotating salted hash computed in the database – the IP is never stored.
const TYPES = new Set(['page_view', 'form_start', 'form_submit', 'form_step', 'whatsapp_click', 'phone_click', 'email_click', 'cta_click', 'ping']);
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|vercel/i;

const dec = (v) => {
  if (!v) return null;
  try {
    return decodeURIComponent(v).slice(0, 80);
  } catch {
    return String(v).slice(0, 80);
  }
};
// City-level only: rounded to 0.1° (~10 km)
const coord = (v, lim) => {
  const n = Number(v);
  return v && Number.isFinite(n) && Math.abs(n) <= lim ? Math.round(n * 10) / 10 : null;
};

function device(ua) {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(ua)) return 'mobile';
  return 'desktop';
}

export async function POST(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  let b = {};
  try {
    b = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const type = String(b.type || '');
  if (!TYPES.has(type)) return new NextResponse(null, { status: 400 });
  const h = request.headers;
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || '';
  const country = (h.get('x-vercel-ip-country') || '').toUpperCase();
  const ref = typeof b.ref === 'string' ? b.ref.toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').slice(0, 120) : '';
  const payload = {
    p_type: type,
    p_path: String(b.path || '').split(/[?#]/)[0].slice(0, 200) || null,
    p_locale: ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'].includes(b.locale) ? b.locale : null,
    p_label: b.label ? String(b.label).replace(/[^\w\- ]/g, '').slice(0, 80) : null,
    p_country: /^[A-Z]{2}$/.test(country) ? country : null,
    p_region: dec(h.get('x-vercel-ip-country-region')),
    p_city: dec(h.get('x-vercel-ip-city')),
    p_ip: ip.slice(0, 64),
    p_ua: ua.slice(0, 300),
    p_device: device(ua),
    p_referrer: ref || null,
    p_lat: coord(h.get('x-vercel-ip-latitude'), 90),
    p_lon: coord(h.get('x-vercel-ip-longitude'), 180),
  };
  // Landing page view: traffic channel / source / campaign
  if (type === 'page_view' && b.entry === true) {
    const a = b.attr && typeof b.attr === 'object' ? b.attr : {};
    const t = classify(a, ref);
    payload.p_channel = t.channel;
    payload.p_src = t.source.slice(0, 120);
    payload.p_medium = t.medium;
    payload.p_campaign = t.campaign;
  }
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/rpc/log_site_event`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
  } catch {}
  return new NextResponse(null, { status: 204 });
}
