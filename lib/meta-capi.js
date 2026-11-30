// Meta Conversions API (server-side "Lead"). Active only when META_CAPI_TOKEN is set in the server env
// and the visitor accepted marketing cookies. Personal data is SHA-256 hashed; no health/treatment data is sent.
import { createHash } from 'node:crypto';

const h = (v) => (v ? createHash('sha256').update(String(v).trim().toLowerCase()).digest('hex') : undefined);

export async function sendMetaLead({ pixelId, eventId, phone, email, country, ip, ua, fbp, fbc, url }) {
  const token = process.env.META_CAPI_TOKEN;
  if (!token || !/^\d{8,20}$/.test(String(pixelId || ''))) return;
  const user_data = Object.fromEntries(Object.entries({
    ph: phone ? [h(String(phone).replace(/\D/g, ''))] : undefined,
    em: email ? [h(email)] : undefined,
    country: country ? [h(country)] : undefined,
    client_ip_address: ip || undefined,
    client_user_agent: ua || undefined,
    fbp: fbp || undefined,
    fbc: fbc || undefined,
  }).filter(([, v]) => v !== undefined));
  const payload = { data: [{ event_name: 'Lead', event_time: Math.floor(Date.now() / 1000), event_id: eventId || undefined, action_source: 'website', event_source_url: url || undefined, user_data }] };
  if (process.env.META_CAPI_TEST_CODE) payload.test_event_code = process.env.META_CAPI_TEST_CODE;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    const res = await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal, cache: 'no-store',
    });
    clearTimeout(t);
    if (!res.ok) console.error('meta capi', res.status);
  } catch (e) {
    console.error('meta capi failed');
  }
}
