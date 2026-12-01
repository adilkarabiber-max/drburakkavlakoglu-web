// CRM pipeline stages. Stored in site_settings.crm_stages (admin-editable).
// Every stage maps to a system status (leads.status) so reports and the dashboard keep working.
// (no server imports here: also used by client components)
const SYS = [
  ['new', 'Yeni başvuru', '#1E4BA3', 'Henüz aranmadı'],
  ['contacted', 'Ön görüşme', '#3D4B5C', 'Telefonla bilgi verildi'],
  ['medical_review', 'Tetkik incelemesi', '#5B2A9A', 'Rapor ve tahliller doktor incelemesinde'],
  ['offer_sent', 'Muayene randevusu', '#B7791F', 'Muayene tarihi verildi'],
  ['booked', 'Ameliyat planlandı', '#0B5E33', 'Ameliyat tarihi kesinleşti'],
  ['completed', 'Ameliyat sonrası takip', '#12804A', 'Kontroller sürüyor'],
  ['lost', 'Kapandı', '#9B1C1C', 'Vazgeçti / ulaşılamadı'],
];
const STATUS_KEYS = SYS.map((x) => x[0]);

export const STAGE_COLORS = ['#1E4BA3', '#3D4B5C', '#5B2A9A', '#B7791F', '#0B5E33', '#12804A', '#9B1C1C', '#0E7490', '#C2410C', '#BE185D', '#4D7C0F', '#2D6A60'];
export const CLOSED = ['completed', 'lost'];

export const DEFAULT_STAGES = SYS.map(([key, label, color, hint]) => ({ key, label, color, base: key, hint }));

const KEY = /^[a-z0-9_-]{1,40}$/;

export function cleanStages(list) {
  if (!Array.isArray(list)) return null;
  const seen = new Set();
  const out = [];
  list.forEach((s) => {
    if (!s || !KEY.test(String(s.key)) || seen.has(s.key)) return;
    const label = String(s.label || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!label) return;
    seen.add(s.key);
    out.push({
      key: s.key,
      label,
      color: STAGE_COLORS.includes(s.color) ? s.color : STAGE_COLORS[0],
      base: STATUS_KEYS.includes(s.base) ? s.base : 'contacted',
      hint: String(s.hint || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    });
  });
  return out.length ? out.slice(0, 20) : null;
}

export function stagesFrom(value) {
  return cleanStages(value?.stages) || DEFAULT_STAGES;
}

export async function loadStages(supabase) {
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'crm_stages').maybeSingle();
  return stagesFrom(data?.value);
}

// Which column a lead sits in: its own stage if it still exists, else the first stage for its status
export function stageOf(lead, stages) {
  if (lead.stage && stages.some((s) => s.key === lead.stage)) return lead.stage;
  return (stages.find((s) => s.key === lead.status) || stages.find((s) => s.base === lead.status) || stages[0]).key;
}

export function stageKeyFrom(label, taken) {
  const base = String(label || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'asama';
  let k = base;
  let i = 2;
  while (taken.has(k)) k = `${base}-${i++}`;
  return k;
}
