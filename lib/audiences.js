// Builds the customer list (one row per person) from leads. Server-side only.
export function groupCustomers(leads = []) {
  const map = new Map();
  for (const l of leads) {
    const key = l.phone_e164 || (l.email || '').toLowerCase() || l.id;
    const d = l.details || {};
    const cat = l.treatment_categories?.key || null;
    let c = map.get(key);
    if (!c) {
      c = { key, id: l.id, name: l.full_name, phone: l.phone_e164, email: l.email || '', locale: l.locale, country: d.residence_country || '', cats: new Set(), choices: new Set(), count: 0, first: l.created_at, last: l.created_at, status: l.status, marketing: false, booked: false };
      map.set(key, c);
    }
    c.count += 1;
    if (cat) c.cats.add(cat);
    if (d.treatment_choice) c.choices.add(d.treatment_choice);
    if (d.marketing_consent) c.marketing = true;
    if (!c.email && l.email) c.email = l.email;
    if (!c.country && d.residence_country) c.country = d.residence_country;
    if (['booked', 'completed'].includes(l.status)) c.booked = true;
    if (l.created_at > c.last) { c.last = l.created_at; c.status = l.status; c.id = l.id; c.name = l.full_name; }
    if (l.created_at < c.first) c.first = l.created_at;
  }
  return [...map.values()].sort((a, b) => (a.last < b.last ? 1 : -1));
}

export function filterCustomers(list, { kat, dil, izin, ulke }) {
  return list.filter((c) => (!kat || c.cats.has(kat)) && (!dil || c.locale === dil) && (!izin || c.marketing) && (!ulke || c.country === ulke));
}

export function countryName(code) {
  if (!code) return '';
  if (code === 'OTHER') return 'Diğer';
  try {
    return new Intl.DisplayNames(['tr'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
}
