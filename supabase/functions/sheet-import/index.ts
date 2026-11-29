import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

// Receives new rows from the Google Sheet that Meta's native Lead Ads integration fills,
// and creates CRM leads (deduplicated by Meta lead id).
// Column mapping set in Admin → E-Tablolar CRM (site_settings 'meta_sheet_map') wins over auto-detection.
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });

const DIAL: [string, string][] = [['353', 'IE'], ['352', 'LU'], ['49', 'DE'], ['43', 'AT'], ['41', 'CH'], ['44', 'GB'], ['90', 'TR'], ['31', 'NL'], ['32', 'BE'], ['33', 'FR'], ['39', 'IT'], ['34', 'ES'], ['45', 'DK'], ['46', 'SE'], ['47', 'NO'], ['48', 'PL'], ['420', 'CZ'], ['36', 'HU'], ['30', 'GR'], ['7', 'RU'], ['1', 'US'], ['971', 'AE'], ['966', 'SA'], ['974', 'QA'], ['965', 'KW']];
const LOCALE_BY_COUNTRY: Record<string, string> = { DE: 'de', AT: 'de', CH: 'de', LU: 'de', TR: 'tr', GB: 'en', IE: 'en', US: 'en' };
const CAT_RULES: [RegExp, string][] = [
  [/haar|hair|saç|sac ekimi|bart|beard|sakal|augenbrau|kaş|fue|dhi/i, 'hair'],
  [/magen|sleeve|schlauch|bypass|ballon|balloon|tüp|tup mide|obez|adipos|bariat|weight/i, 'bariatric'],
  [/zahn|zähne|dental|diş|dis |veneer|implant|krone|crown|all.?on|zirkon|lamina/i, 'dental'],
  [/nase|rhino|burun|lid|eyelid|göz kapağı|facelift|gesicht|face|yüz|ohr|kulak/i, 'face'],
  [/auge|lasik|laser eye|göz|goz|femto|linse/i, 'eye'],
  [/brust|breast|meme|bauch|tummy|karın|fett|lipo|bbl|butt|straff|plastic|estetik|ästhet|mommy/i, 'plastic'],
];
const TARGETS = new Set(['auto', 'full_name', 'first_name', 'last_name', 'phone', 'email', 'treatment', 'period', 'country', 'note', 'consent', 'question', 'ignore']);

const norm = (k: string) => String(k || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const yes = (v: string) => /^(true|yes|ja|evet|1|x|checked|onay|ich stimme zu|i agree|einverstanden|kabul)/i.test(String(v || '').trim());

function phoneOf(raw: string) {
  let d = String(raw || '').replace(/^p:/i, '').replace(/[^\d+]/g, '');
  if (d.startsWith('00')) d = `+${d.slice(2)}`;
  if (!d.startsWith('+')) d = `+${d.replace(/^0+/, '')}`;
  if (!/^\+[1-9][0-9]{6,14}$/.test(d)) return null;
  const digits = d.slice(1);
  const hit = DIAL.find(([p]) => digits.startsWith(p));
  return { e164: d, country: hit ? hit[1] : 'XX' };
}

type Field = { to?: string; title?: string };

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.token !== 'string' || !Array.isArray(body.rows)) return json({ error: 'bad request' }, 400);
  const { data: cfg } = await db.from('site_settings').select('value').eq('key', 'meta_sheet').single();
  if (!cfg?.value?.token || body.token !== cfg.value.token) return json({ error: 'forbidden' }, 403);

  // Remember the column headers seen (names only, never values) so the admin can map them
  const columns: Record<string, string> = { ...(cfg.value.columns || {}) };
  const heads: string[] = [
    ...(Array.isArray(body.headers) ? body.headers : []),
    ...body.rows.slice(0, 50).flatMap((r: Record<string, unknown>) => Object.keys(r || {})),
  ].map((h) => String(h || '').trim().slice(0, 200)).filter(Boolean);
  for (const h of heads) { const k = norm(h); if (k && !columns[k] && Object.keys(columns).length < 120) columns[k] = h; }

  const { data: mapRow } = await db.from('site_settings').select('value').eq('key', 'meta_sheet_map').maybeSingle();
  const fields: Record<string, Field> = mapRow?.value?.fields || {};
  const to = (k: string) => { const t = fields[k]?.to; return t && TARGETS.has(t) ? t : 'auto'; };

  const { data: cats } = await db.from('treatment_categories').select('id, key');
  const catId = Object.fromEntries((cats || []).map((c: { key: string; id: string }) => [c.key, c.id]));
  let imported = 0;
  let duplicates = 0;
  const skipped: string[] = [];

  for (const raw of body.rows.slice(0, 500)) {
    const r: Record<string, string> = {};
    const label: Record<string, string> = {};
    Object.entries(raw || {}).forEach(([k, v]) => { const n = norm(k); if (!n) return; r[n] = String(v ?? '').slice(0, 1000).trim(); label[n] = String(k).trim(); });

    // Mapped columns first, then automatic detection for anything left on "auto"
    const mapped = (t: string) => Object.keys(r).filter((k) => to(k) === t && r[k]).map((k) => r[k]);
    const used = new Set<string>();
    const auto = (re: RegExp) => { for (const [k, v] of Object.entries(r)) if (to(k) === 'auto' && re.test(k) && v) { used.add(k); return v; } return ''; };
    const get = (t: string, re: RegExp | null, sep = ' ') => { const m = mapped(t); return m.length ? m.join(sep) : re ? auto(re) : ''; };

    const metaId = String(r.id || r.lead_id || '').replace(/^l:/i, '').trim();
    const first = get('first_name', /^(first_name|vorname|ad)$/);
    const last = get('last_name', /^(last_name|nachname|soyad)$/);
    const name = (get('full_name', /^(full_name|name|vollstandiger_name|ad_soyad|isim)$/) || `${first} ${last}`).trim().slice(0, 120);
    const ph = phoneOf(mapped('phone')[0] || auto(/phone|telefon|handy|mobil|whatsapp/));
    if (!name || name.length < 2 || !ph) { skipped.push(metaId || name || '?'); continue; }
    if (metaId) {
      const { data: ex } = await db.from('leads').select('id').eq('source->>meta_lead_id', metaId).maybeSingle();
      if (ex) { duplicates++; continue; }
    }
    const email = (mapped('email')[0] || auto(/^(email|e_mail|e_posta|mail)$/)).toLowerCase();
    const treatText = get('treatment', /tedavi|behandlung|treatment|eingriff|operation|interesse|ilgi|hizmet|service|welche/, ', ');
    const period = get('period', null, ', ');
    const country = get('country', null, ', ');
    const note = get('note', null, '\n');
    const campaign = r.campaign_name || '';
    const formName = r.form_name || body.sheet || '';
    const hay = `${treatText} ${campaign} ${formName} ${r.adset_name || ''} ${r.ad_name || ''}`;
    const cat = (CAT_RULES.find(([re]) => re.test(hay)) || [null, null])[1];
    const consentKeys = Object.keys(r).filter((k) => to(k) === 'consent');
    const consentAuto = consentKeys.length ? null : Object.keys(r).find((k) => to(k) === 'auto' && /consent|einwilligung|onay|kvkk|datenschutz|gesundheit|saglik|health/.test(k));
    const consent = consentKeys.length ? consentKeys.every((k) => yes(r[k])) : consentAuto ? yes(r[consentAuto]) : false;
    const lang = /(^|[^a-z])(tr|turk)/i.test(`${campaign} ${formName}`) ? 'tr' : /(^|[^a-z])(en|uk|english)/i.test(`${campaign} ${formName}`) ? 'en' : LOCALE_BY_COUNTRY[ph.country] || 'de';
    const platform = String(r.platform || '').toLowerCase();

    // Form questions: everything marked "question", plus unknown columns left on "auto"
    const known = /^(id|lead_id|created_time|ad_id|ad_name|adset_id|adset_name|campaign_id|campaign_name|form_id|form_name|is_organic|platform|full_name|first_name|last_name|phone_number|email|lead_status)$/;
    if (consentAuto) used.add(consentAuto);
    const answers: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      if (!v || used.has(k)) continue;
      const t = to(k);
      if (t === 'question' || (t === 'auto' && !known.test(k))) answers[(fields[k]?.title || label[k] || k).slice(0, 120)] = v.slice(0, 500);
    }
    const created = Date.parse(r.created_time || '') || Date.now();

    const { error } = await db.from('leads').insert({
      locale: lang,
      full_name: name,
      phone_country: ph.country,
      phone_e164: ph.e164,
      whatsapp: true,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email.slice(0, 200) : null,
      category_id: cat ? catId[cat] || null : null,
      preferred_period: period ? period.slice(0, 60) : null,
      details: {
        treatment_choice: treatText ? treatText.slice(0, 80) : undefined,
        residence_country: country ? country.slice(0, 60) : undefined,
        note: note ? note.slice(0, 2000) : undefined,
        meta_answers: Object.keys(answers).length ? answers : undefined,
      },
      source: {
        channel: 'meta',
        meta_lead_id: metaId || undefined,
        meta_form: formName || undefined,
        utm_campaign: campaign || undefined,
        ad_name: r.ad_name || undefined,
        traffic: r.is_organic === 'true' ? 'organic_social' : 'paid_social',
        traffic_source: platform === 'ig' ? 'instagram' : 'facebook',
        imported_via: 'google_sheets',
      },
      consent_health_data: consent,
      consent_text_version: consent ? 'meta-form-consent' : 'meta-form-no-health-consent',
      consent_at: new Date(created).toISOString(),
      created_at: new Date(created).toISOString(),
    });
    if (error) skipped.push(metaId || name);
    else imported++;
  }

  const hadRows = body.rows.length > 0;
  const total = Number(cfg.value.total || 0) + imported;
  const value = hadRows
    ? { ...cfg.value, columns, total, last_import_at: new Date().toISOString(), last_result: { imported, duplicates, skipped: skipped.length, sheet: body.sheet || null } }
    : { ...cfg.value, columns, headers_seen_at: new Date().toISOString() };
  await db.from('site_settings').update({ value }).eq('key', 'meta_sheet');
  return json({ ok: true, imported, duplicates, skipped: skipped.length });
});
