// Marketing / measurement IDs, stored in site_settings.tracking (public values).
// Every value is validated against a strict pattern so nothing else can reach a <script>.
const RX = {
  gsc: /^[A-Za-z0-9_-]{20,90}$/,
  ga4: /^G-[A-Z0-9]{4,14}$/,
  gtm: /^GTM-[A-Z0-9]{4,12}(,GTM-[A-Z0-9]{4,12}){0,2}$/, // up to 3 containers, comma-separated
  gads: /^AW-\d{6,14}$/,
  gads_label: /^[A-Za-z0-9_-]{4,40}$/,
  meta: /^\d{8,20}$/,
  gads_tag: /^GTM-[A-Z0-9]{4,12}$/,
};

export function cleanTracking(input = {}) {
  const out = {};
  let gsc = String(input.gsc || '').trim();
  const m = gsc.match(/content=["']([^"']+)["']/); // full <meta> tag pasted
  if (m) gsc = m[1];
  const v = {
    gsc,
    ga4: String(input.ga4 || '').trim().toUpperCase(),
    gtm: [...new Set((String(input.gtm || '').match(/GTM-[A-Za-z0-9]{4,12}/g) || []).map((x) => x.toUpperCase()))].slice(0, 3).join(','),
    gads: String(input.gads || '').trim().toUpperCase(),
    gads_label: String(input.gads_label || '').trim(),
    meta: String(input.meta || '').replace(/\s/g, ''),
    gads_tag: (String(input.gads_tag || '').match(/GTM-[A-Za-z0-9]{4,12}/) || [''])[0].toUpperCase(),
  };
  Object.keys(RX).forEach((k) => {
    if (v[k] && RX[k].test(v[k])) out[k] = v[k];
  });
  return out;
}

export function invalidFields(input = {}) {
  const ok = cleanTracking(input);
  return Object.keys(RX).filter((k) => String(input[k] || '').trim() && !ok[k]);
}

// All Tag Manager containers to load: Analytics page (gtm, comma-separated) + Google Ads page (gads_tag)
export const gtmIds = (t = {}) => [...new Set([...String(t.gtm || '').split(','), t.gads_tag || ''].filter(Boolean))];
