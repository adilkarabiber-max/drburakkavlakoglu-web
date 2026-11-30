// Keyword groups for the admin SEO page (site_settings.seo_keywords – not public).
import { TREATMENT_SLUGS } from './treatments';

export const KW_LOCATIONS = {
  antalya: 'İstanbul',
  turkiye: 'Türkiye',
  yurtdisi: 'Yurt dışı (Ausland / abroad)',
  genel: 'Konumsuz (genel)',
  marka: 'Marka',
};
export const KW_LANG = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca' };
// What a keyword group is used for: organic content (SEO), paid search (Google Ads) or both
export const KW_PURPOSE = { seo: 'SEO', ads: 'Reklam', both: 'SEO + Reklam' };
export const kwPurpose = (g) => (KW_PURPOSE[g?.purpose] ? g.purpose : 'seo');

// Research / information searches suit content (blog, guides); the rest signal intent to book
const INFO_RX = /erfahrung|review|recovery|risik|risk|diet|ernährung|heilung|shock loss|voraussetzung|leben nach|sonrası|beslenme|\boder\b|\bvs\b|bmi |candidate/i;

// Splits groups by purpose: location groups (Türkiye / Antalya / abroad) → ads, with their research
// searches moved into a sibling SEO group; general (no location) → SEO; brand → both.
export function splitByPurpose(groups) {
  const out = [];
  groups.forEach((g) => {
    if (g.purpose) { out.push(g); return; }
    if (g.location === 'marka') { out.push({ ...g, purpose: 'both' }); return; }
    if (!['turkiye', 'antalya', 'yurtdisi'].includes(g.location)) { out.push({ ...g, purpose: 'seo' }); return; }
    const info = g.keywords.filter((k) => INFO_RX.test(k));
    const ads = g.keywords.filter((k) => !INFO_RX.test(k));
    if (ads.length) out.push({ ...g, keywords: ads, purpose: 'ads' });
    if (info.length) out.push({ ...g, id: `${g.id}-seo`, name: `${g.name} · Bilgi`, keywords: info, purpose: 'seo' });
  });
  return out;
}

// Starter suggestions per language × treatment × location (search terms only – no volumes or prices)
// Priority: Turkish (Türkiye) and English; German kept short.
const SEED = {
  tr: {
    bariatric: {
      antalya: ['obezite cerrahisi istanbul', 'tüp mide ameliyatı istanbul', 'gastrik bypass istanbul', 'mide balonu istanbul', 'mide küçültme ameliyatı istanbul', 'obezite cerrahı istanbul'],
      genel: ['obezite cerrahisi', 'obezite ameliyatı', 'mide küçültme ameliyatı', 'tüp mide', 'tüp mide ameliyatı', 'mide bypass', 'gastrik bypass', 'mini bypass', 'mini gastrik bypass', 'mide balonu', 'endoskopik sleeve gastroplasti', 'bariclip', 'tüp mide revizyon'],
      info: ['tüp mide sonrası beslenme', 'tüp mide ameliyatı riskleri', 'tüp mide mi gastrik bypass mı', 'mide küçültme ameliyatı şartları', 'mide balonu kaç kilo verdirir', 'obezite ameliyatı kimlere yapılır'],
    },
    metabolic: { genel: ['metabolik cerrahi', 'diyabet cerrahisi', 'tip 2 diyabet ameliyatı', 'şeker hastalığı ameliyatı', 'transit bipartisyon'], antalya: ['metabolik cerrahi istanbul', 'diyabet cerrahisi istanbul'] },
    oncologic: { genel: ['mide kanseri ameliyatı', 'pankreas kanseri ameliyatı', 'whipple ameliyatı', 'onkolojik cerrahi'], antalya: ['mide kanseri ameliyatı istanbul', 'pankreas kanseri cerrahisi istanbul'] },
  },
  en: {
    bariatric: {
      turkiye: ['gastric sleeve turkey', 'gastric sleeve istanbul', 'gastric bypass turkey', 'gastric balloon turkey', 'weight loss surgery turkey', 'bariatric surgery turkey', 'bariatric surgeon istanbul', 'mini gastric bypass turkey'],
      genel: ['gastric sleeve', 'gastric bypass', 'mini gastric bypass', 'gastric balloon', 'bariatric surgery', 'weight loss surgery', 'endoscopic sleeve gastroplasty', 'gastric sleeve revision'],
      info: ['gastric sleeve recovery', 'gastric sleeve diet', 'gastric sleeve risks', 'bmi for weight loss surgery', 'gastric sleeve vs gastric bypass'],
    },
    metabolic: { genel: ['metabolic surgery', 'diabetes surgery', 'type 2 diabetes surgery', 'transit bipartition'], turkiye: ['diabetes surgery turkey'] },
    oncologic: { genel: ['stomach cancer surgery', 'pancreatic cancer surgery', 'whipple procedure'], turkiye: ['cancer surgery turkey'] },
  },
  de: {
    bariatric: { turkiye: ['Schlauchmagen Türkei', 'Magenbypass Türkei', 'Magenballon Türkei'], genel: ['Schlauchmagen', 'Magenbypass', 'Magenverkleinerung'] },
  },
};
const BRAND = { tr: ['Burak Kavlakoğlu', 'Prof. Dr. Burak Kavlakoğlu', 'Burak Kavlakoğlu yorumlar'], en: ['Burak Kavlakoglu', 'Dr Burak Kavlakoglu'], de: ['Burak Kavlakoglu', 'Prof. Dr. Burak Kavlakoglu'] };
const CAT_NAME = { bariatric: 'Obezite', metabolic: 'Metabolik', oncologic: 'Onkolojik' };

export function seedGroups() {
  const out = [];
  Object.entries(SEED).forEach(([l, cats]) => {
    Object.entries(cats).forEach(([cat, locs]) => {
      Object.entries(locs).forEach(([loc0, kws]) => {
        const info = loc0 === 'info';
        const loc = info ? 'genel' : loc0;
        out.push({ id: `${l}-${cat}-${loc0}`, name: `${CAT_NAME[cat]} · ${info ? 'Bilgi aramaları' : KW_LOCATIONS[loc].split(' (')[0]}`, ...(info ? { purpose: 'seo' } : {}), locale: l, location: loc, category: cat, target: `/${l}/${TREATMENT_SLUGS[cat][l]}`, keywords: kws, note: '' });
      });
    });
    out.push({ id: `${l}-brand`, name: 'Marka', locale: l, location: 'marka', category: '', target: `/${l}`, keywords: BRAND[l], note: '' });
  });
  return splitByPurpose(out);
}

const norm = (s) => String(s || '').toLocaleLowerCase('de').replace(/[-–]/g, ' ').replace(/\s+/g, ' ').trim();

// Does the target page's title/description already use the keyword?
export function coverage(kw, page) {
  if (!page) return { tone: 'bad', text: 'Hedef sayfa yok' };
  const k = norm(kw);
  const t = norm(page.title);
  const d = norm(page.description);
  if (t.includes(k)) return { tone: 'ok', text: 'Başlıkta' };
  if (d.includes(k)) return { tone: 'ok', text: 'Açıklamada' };
  const words = k.split(' ').filter((w) => w.length > 2);
  const hay = `${t} ${d}`;
  if (words.length && words.every((w) => hay.includes(w))) return { tone: 'warn', text: 'Kısmen' };
  return { tone: 'bad', text: 'Geçmiyor' };
}

// Published blog posts that target the keyword (focus keyword, title or meta title).
export function blogCoverage(kw, posts = []) {
  const k = norm(kw);
  const words = k.split(' ').filter((w) => w.length > 2);
  const full = [];
  const part = [];
  posts.forEach((b) => {
    const fk = norm(b.focus_keyword);
    const t = `${norm(b.title)} ${norm(b.meta_title)}`;
    if (fk === k || t.includes(k)) full.push(b);
    else if (words.length && words.every((w) => t.includes(w) || fk.includes(w))) part.push(b);
  });
  return { full, part };
}
