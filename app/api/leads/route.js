import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { FILE_PATH_RE, MAX_FILES } from '@/lib/files';
import { LOCALES, CATEGORY_KEYS, COUNTRY_CODES, DIAL, CONSENT_VERSION } from '@/lib/i18n';
import { classify } from '@/lib/traffic';
import { sendMetaLead } from '@/lib/meta-capi';

export const runtime = 'nodejs';

function str(v, max) {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!s) return null;
  return s.slice(0, max);
}

function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) return undefined;
  return n;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (body && typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const locale = LOCALES.includes(body?.locale) ? body.locale : null;
  const isQuestion = body?.category === 'question';
  const category = CATEGORY_KEYS.includes(body?.category) ? body.category : null;
  const fullName = str(body?.full_name, 120);
  const country = COUNTRY_CODES.includes(body?.phone_country) ? body.phone_country : null;
  const digits = typeof body?.phone === 'string' ? body.phone.replace(/\D/g, '').replace(/^0+/, '') : '';
  const e164 = country ? `${DIAL[country]}${digits}` : '';
  const email = str(body?.email, 200);

  if (!locale || (!category && !isQuestion) || !fullName || fullName.length < 2 || !country) {
    return NextResponse.json({ ok: false, error: 'invalid_fields' }, { status: 400 });
  }
  if (!/^\+[1-9][0-9]{6,14}$/.test(e164)) {
    return NextResponse.json({ ok: false, error: 'invalid_phone' }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 });
  }
  if (body?.consent !== true) {
    return NextResponse.json({ ok: false, error: 'consent_required' }, { status: 400 });
  }

  const d = body?.details || {};
  const height = num(d.height_cm, 100, 250);
  const weight = num(d.weight_kg, 30, 400);
  const details = {
    treatment_choice: isQuestion ? 'Soru' : str(body?.treatment, 80) || undefined,
    height_cm: height,
    weight_kg: weight,
    bmi: height && weight ? Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10 : undefined,
    comorbidities: Array.isArray(d.comorbidities) ? d.comorbidities.filter((x) => typeof x === 'string').slice(0, 10).map((x) => x.slice(0, 60)) : undefined,
    norwood: num(d.norwood, 1, 7),
    dental_situation: str(d.dental_situation, 120) || undefined,
    note: str(d.note, 1000) || undefined,
    marketing_consent: body?.marketing_consent === true ? true : undefined,
    gender: ['male', 'female', 'na'].includes(d.gender) ? d.gender : undefined,
    hair_area: ['hairline', 'crown', 'diffuse', 'beardbrow'].includes(d.hair_area) ? d.hair_area : undefined,
    age: num(d.age, 16, 99),
    files: Array.isArray(body?.files)
      ? body.files
          .filter((f) => f && typeof f.path === 'string' && FILE_PATH_RE.test(f.path))
          .slice(0, MAX_FILES)
          .map((f) => ({ path: f.path, name: str(f.name, 120) || f.path }))
      : undefined,
    residence_country: typeof d.residence_country === 'string' && /^[A-Z]{2}$|^OTHER$/.test(d.residence_country) ? d.residence_country : undefined,
  };
  const s = body?.source || {};
  const clickIds = ['gclid', 'gbraid', 'wbraid', 'dclid', 'msclkid', 'fbclid', 'ttclid', 'li_fat_id', 'twclid'].filter((k) => s[k]);
  const refHost = str(s.ref, 120) || (() => {
    try {
      return s.referrer ? new URL(String(s.referrer)).hostname : '';
    } catch {
      return '';
    }
  })();
  const t = classify({ ...Object.fromEntries(clickIds.map((k) => [k, '1'])), utm_source: s.utm_source, utm_medium: s.utm_medium, utm_campaign: s.utm_campaign }, refHost);
  const source = {
    utm_source: str(s.utm_source, 100) || undefined,
    utm_medium: str(s.utm_medium, 100) || undefined,
    utm_campaign: str(s.utm_campaign, 150) || undefined,
    referrer: refHost || undefined,
    landing_path: str(s.landing_path, 200) || undefined,
    page_path: str(s.page_path, 200) || undefined,
    form: str(s.form, 30) || undefined,
    click_ids: clickIds.length ? clickIds : undefined,
    traffic: t.channel,
    traffic_source: t.source,
  };

  try {
    const supabase = createAdminClient();
    const { data: cat } = await supabase.from('treatment_categories').select('id').eq('key', category || '').maybeSingle();

    const { error } = await supabase.from('leads').insert({
      locale,
      full_name: fullName,
      phone_country: country,
      phone_e164: e164,
      whatsapp: body?.whatsapp !== false,
      email,
      category_id: cat?.id || null,
      preferred_period: str(body?.preferred_period, 60),
      details: JSON.parse(JSON.stringify(details)),
      source: JSON.parse(JSON.stringify(source)),
      consent_health_data: true,
      consent_text_version: CONSENT_VERSION,
    });
    if (error) {
      console.error('lead insert failed', error.message);
      return NextResponse.json({ ok: false, error: 'save_failed' }, { status: 500 });
    }
    if (body?.ad_consent === true && process.env.META_CAPI_TOKEN) {
      const { data: tr } = await supabase.from('site_settings').select('value').eq('key', 'tracking').maybeSingle();
      const ck = request.headers.get('cookie') || '';
      const get = (n) => (ck.match(new RegExp(`(?:^|; )${n}=([^;]+)`)) || [])[1];
      await sendMetaLead({
        pixelId: tr?.value?.meta,
        eventId: str(body?.event_id, 80),
        phone: e164,
        email,
        country: country ? country.toLowerCase() : null,
        ip: (request.headers.get('x-forwarded-for') || '').split(',')[0].trim(),
        ua: request.headers.get('user-agent'),
        fbp: get('_fbp'),
        fbc: get('_fbc'),
        url: request.headers.get('referer'),
      });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('lead route error', e?.message);
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 });
  }
}
