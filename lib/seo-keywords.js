// Keyword groups for the admin SEO page (site_settings.seo_keywords – not public).
import { TREATMENT_SLUGS } from './treatments';

export const KW_LOCATIONS = {
  antalya: 'Antalya',
  turkiye: 'Türkiye',
  yurtdisi: 'Yurt dışı (Ausland / abroad)',
  genel: 'Konumsuz (genel)',
  marka: 'Marka',
};
export const KW_LANG = { de: 'Almanca', tr: 'Türkçe', en: 'İngilizce' };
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
const SEED = {
  de: {
    bariatric: { turkiye: ['Magenverkleinerung Türkei', 'Schlauchmagen Türkei', 'Schlauchmagen OP Türkei', 'Magenbypass Türkei', 'Magenballon Türkei', 'Adipositas OP Türkei', 'Magen OP Türkei', 'Schlauchmagen Türkei Erfahrungen', 'Magenballon Türkei Erfahrungen'], antalya: ['Magenverkleinerung Antalya', 'Schlauchmagen Antalya', 'Magenbypass Antalya', 'Magenballon Antalya', 'Adipositas Chirurgie Antalya', 'Schlauchmagen OP Antalya'], yurtdisi: ['Magenverkleinerung Ausland', 'Schlauchmagen Ausland', 'Magenverkleinerung Erfahrungen Türkei', 'Magenbypass Ausland', 'Magenballon Ausland'], genel: ['Magenverkleinerung', 'Schlauchmagen', 'Magenbypass', 'Magenballon', 'Adipositas OP', 'Schlauchmagen Voraussetzungen', 'Leben nach Schlauchmagen', 'Mini Bypass', 'Schlauchmagen Revision', 'Schlauchmagen Ernährung', 'Schlauchmagen Risiken', 'Magenballon Erfahrungen', 'Magenbypass oder Schlauchmagen'] },
    plastic: { turkiye: ['Bauchdeckenstraffung Türkei', 'Fettabsaugung Türkei', 'Brustvergrößerung Türkei', 'Bruststraffung Türkei', 'Oberarmstraffung Türkei', 'BBL Türkei', 'Schönheits OP Türkei', 'Liposuktion Türkei', 'Lipödem OP Türkei', 'Mommy Makeover Türkei', 'Brust OP Türkei', 'Bodylift Türkei', 'Brustverkleinerung Türkei', 'Oberschenkelstraffung Türkei'], antalya: ['Bauchdeckenstraffung Antalya', 'Fettabsaugung Antalya', 'Brust OP Antalya', 'Schönheitschirurgie Antalya', 'Brustvergrößerung Antalya'], yurtdisi: ['Schönheitsoperation Ausland', 'Bauchdeckenstraffung Ausland', 'Brustvergrößerung Ausland', 'Fettabsaugung Ausland'], genel: ['Bauchdeckenstraffung', 'Fettabsaugung', 'Brustvergrößerung', 'Bruststraffung', 'Lipödem OP', 'Oberarmstraffung', 'Liposuktion', 'Bodylift', 'Brustverkleinerung', 'Mommy Makeover', 'Hautstraffung nach Gewichtsverlust', 'Oberschenkelstraffung'] },
    hair: { turkiye: ['Haartransplantation Türkei', 'FUE Haartransplantation Türkei', 'DHI Haartransplantation Türkei', 'Barttransplantation Türkei', 'Augenbrauentransplantation Türkei', 'Haare Türkei', 'Haartransplantation Türkei Erfahrungen', 'Haartransplantation Frauen Türkei'], antalya: ['Haartransplantation Antalya', 'Barttransplantation Antalya', 'Haartransplantation Antalya Erfahrungen'], yurtdisi: ['Haartransplantation Ausland'], genel: ['Haartransplantation', 'FUE Haartransplantation', 'DHI Haartransplantation', 'Barttransplantation', 'Haartransplantation Heilungsverlauf', 'Haartransplantation Frauen', 'Augenbrauentransplantation', 'Saphir FUE', 'Haartransplantation Shock Loss'] },
    dental: { turkiye: ['Zahnimplantate Türkei', 'Veneers Türkei', 'Zahnkronen Türkei', 'Zahnbehandlung Türkei', 'All-on-4 Türkei', 'Zähne Türkei', 'Zahnarzt Türkei', 'Hollywood Smile Türkei', 'Bleaching Türkei'], antalya: ['Zahnarzt Antalya', 'Zahnimplantate Antalya', 'Veneers Antalya', 'Zahnbehandlung Antalya', 'Zahnklinik Antalya'], yurtdisi: ['Zahnimplantate Ausland', 'Zahnersatz Ausland', 'Zahnbehandlung Ausland', 'Veneers Ausland'], genel: ['Zahnimplantate', 'Veneers', 'Zahnkronen', 'All-on-4', 'Zirkonkronen', 'Hollywood Smile', 'Zahnbrücke', 'Implantat oder Brücke', 'Sofortimplantat', 'Bleaching'] },
    eye: { turkiye: ['Augenlasern Türkei', 'LASIK Türkei', 'Linsenimplantat Türkei', 'Augen lasern Türkei', 'Femto LASIK Türkei', 'Multifokallinsen Türkei'], antalya: ['Augenlasern Antalya', 'LASIK Antalya', 'Augenklinik Antalya'], genel: ['Augenlasern', 'LASIK', 'SMILE Augenlasern', 'Linsenimplantat', 'Augen lasern', 'Femto LASIK', 'Multifokallinse', 'Grauer Star OP'] },
    face: { turkiye: ['Nasen-OP Türkei', 'Nasenkorrektur Türkei', 'Lidstraffung Türkei', 'Facelift Türkei', 'Rhinoplastik Türkei', 'Oberlidstraffung Türkei', 'Halsstraffung Türkei'], antalya: ['Nasen-OP Antalya', 'Lidstraffung Antalya', 'Facelift Antalya'], genel: ['Nasen-OP', 'Nasenkorrektur', 'Lidstraffung', 'Facelift', 'Rhinoplastik', 'Oberlidstraffung', 'Unterlidstraffung', 'Halsstraffung'] },
  },
  tr: {
    bariatric: { antalya: ['tüp mide Antalya', 'tüp mide ameliyatı Antalya', 'mide bypass Antalya', 'mide balonu Antalya', 'obezite cerrahisi Antalya'], genel: ['tüp mide ameliyatı', 'mide küçültme ameliyatı', 'obezite cerrahisi', 'mide balonu', 'mide bypass', 'tüp mide', 'mini bypass', 'obezite ameliyatı', 'tüp mide sonrası beslenme', 'tüp mide revizyon'] },
    plastic: { antalya: ['karın germe Antalya', 'liposuction Antalya', 'meme estetiği Antalya', 'estetik cerrahi Antalya', 'estetik Antalya', 'meme büyütme Antalya', 'vaser liposuction Antalya'], genel: ['karın germe', 'liposuction', 'meme estetiği', 'meme büyütme', 'vaser liposuction', 'meme dikleştirme', 'meme küçültme', 'anne estetiği', 'kol germe', 'lipödem ameliyatı', 'BBL'] },
    hair: { antalya: ['saç ekimi Antalya', 'FUE saç ekimi Antalya', 'DHI saç ekimi Antalya', 'sakal ekimi Antalya', 'kaş ekimi Antalya'], genel: ['saç ekimi', 'FUE saç ekimi', 'DHI saç ekimi', 'sakal ekimi', 'kaş ekimi', 'safir FUE', 'kadınlarda saç ekimi', 'saç ekimi sonrası'] },
    dental: { antalya: ['implant Antalya', 'zirkonyum kaplama Antalya', 'diş tedavisi Antalya', 'gülüş tasarımı Antalya', 'diş hekimi Antalya', 'hollywood smile Antalya'], genel: ['implant', 'zirkonyum kaplama', 'gülüş tasarımı', 'lamina diş', 'diş implantı', 'hollywood smile', 'diş beyazlatma', 'porselen diş', 'all on 4'] },
    eye: { antalya: ['göz lazer Antalya', 'LASIK Antalya', 'göz hastanesi Antalya'], genel: ['göz lazer', 'akıllı lens', 'LASIK', 'SMILE göz ameliyatı', 'katarakt ameliyatı', 'trifokal lens'] },
    face: { antalya: ['burun estetiği Antalya', 'göz kapağı estetiği Antalya', 'yüz germe Antalya'], genel: ['burun estetiği', 'göz kapağı estetiği', 'yüz germe', 'rinoplasti', 'boyun germe', 'blefaroplasti'] },
  },
  en: {
    bariatric: { turkiye: ['gastric sleeve Turkey', 'weight loss surgery Turkey', 'gastric bypass Turkey', 'gastric balloon Turkey', 'gastric sleeve Turkey reviews', 'mini gastric bypass Turkey', 'gastric sleeve revision Turkey', 'bariatric surgery Turkey'], antalya: ['gastric sleeve Antalya', 'gastric bypass Antalya', 'bariatric surgery Antalya', 'weight loss surgery Antalya', 'gastric balloon Antalya'], yurtdisi: ['gastric sleeve abroad', 'weight loss surgery abroad', 'gastric bypass abroad', 'bariatric surgery abroad'], genel: ['gastric sleeve', 'gastric bypass', 'gastric balloon', 'weight loss surgery', 'bariatric surgery', 'gastric sleeve recovery', 'gastric sleeve diet', 'mini gastric bypass', 'gastric sleeve revision', 'gastric sleeve risks', 'gastric balloon recovery', 'BMI for weight loss surgery'] },
    plastic: { turkiye: ['tummy tuck Turkey', 'liposuction Turkey', 'breast augmentation Turkey', 'BBL Turkey', 'plastic surgery Turkey', 'mommy makeover Turkey', 'breast lift Turkey', 'arm lift Turkey', 'lipo 360 Turkey', 'breast reduction Turkey', 'body lift Turkey', 'lipedema surgery Turkey'], antalya: ['tummy tuck Antalya', 'liposuction Antalya', 'plastic surgery Antalya', 'breast augmentation Antalya', 'BBL Antalya', 'mommy makeover Antalya'], yurtdisi: ['plastic surgery abroad', 'tummy tuck abroad', 'BBL abroad', 'breast augmentation abroad'], genel: ['tummy tuck', 'liposuction', 'breast augmentation', 'breast lift', 'mommy makeover', 'arm lift', 'lipo 360', 'breast reduction', 'body lift', 'lipedema surgery', 'tummy tuck recovery', 'BBL'] },
    hair: { turkiye: ['hair transplant Turkey', 'FUE hair transplant Turkey', 'beard transplant Turkey', 'DHI hair transplant Turkey', 'sapphire FUE Turkey', 'female hair transplant Turkey', 'eyebrow transplant Turkey', 'hair transplant Turkey reviews'], antalya: ['hair transplant Antalya', 'FUE hair transplant Antalya', 'beard transplant Antalya'], yurtdisi: ['hair transplant abroad'], genel: ['hair transplant', 'FUE hair transplant', 'DHI hair transplant', 'beard transplant', 'hair transplant recovery', 'sapphire FUE', 'female hair transplant', 'eyebrow transplant', 'hair transplant shock loss'] },
    dental: { turkiye: ['dental implants Turkey', 'veneers Turkey', 'dental crowns Turkey', 'Turkey teeth', 'dentist Turkey', 'Hollywood smile Turkey', 'all on 4 Turkey', 'zirconia crowns Turkey', 'teeth whitening Turkey', 'composite bonding Turkey'], antalya: ['dentist Antalya', 'dental implants Antalya', 'veneers Antalya', 'dental clinic Antalya', 'Hollywood smile Antalya', 'dental crowns Antalya'], yurtdisi: ['dental implants abroad', 'veneers abroad', 'dental work abroad'], genel: ['dental implants', 'veneers', 'dental crowns', 'all-on-4 dental implants', 'composite bonding', 'Hollywood smile', 'zirconia crowns', 'dental bridge', 'teeth whitening', 'same day dental implants'] },
    eye: { turkiye: ['laser eye surgery Turkey', 'LASIK Turkey', 'lens replacement surgery Turkey', 'cataract surgery Turkey', 'SMILE eye surgery Turkey'], antalya: ['laser eye surgery Antalya', 'LASIK Antalya'], yurtdisi: ['laser eye surgery abroad'], genel: ['laser eye surgery', 'LASIK', 'SMILE eye surgery', 'lens replacement surgery', 'cataract surgery', 'LASIK recovery', 'multifocal lens'] },
    face: { turkiye: ['rhinoplasty Turkey', 'eyelid surgery Turkey', 'facelift Turkey', 'nose job Turkey', 'blepharoplasty Turkey', 'neck lift Turkey', 'septorhinoplasty Turkey'], antalya: ['rhinoplasty Antalya', 'facelift Antalya', 'nose job Antalya', 'eyelid surgery Antalya'], genel: ['rhinoplasty', 'nose job', 'eyelid surgery', 'blepharoplasty', 'facelift', 'neck lift', 'rhinoplasty recovery', 'septorhinoplasty'] },
  },
};
const BRAND = { de: ['Esviora', 'Esviora Health Travel', 'Esney Health Travel', 'Esney Erfahrungen'], tr: ['Esviora', 'Esviora Health Travel', 'Esney Health Travel'], en: ['Esviora', 'Esviora Health Travel', 'Esney Health Travel', 'Esney reviews'] };
const CAT_NAME = { bariatric: 'Obezite', plastic: 'Plastik cerrahi', hair: 'Saç ekimi', dental: 'Diş', eye: 'Göz', face: 'Yüz' };

export function seedGroups() {
  const out = [];
  Object.entries(SEED).forEach(([l, cats]) => {
    Object.entries(cats).forEach(([cat, locs]) => {
      Object.entries(locs).forEach(([loc, kws]) => {
        out.push({ id: `${l}-${cat}-${loc}`, name: `${CAT_NAME[cat]} · ${KW_LOCATIONS[loc].split(' (')[0]}`, locale: l, location: loc, category: cat, target: `/${l}/${TREATMENT_SLUGS[cat][l]}`, keywords: kws, note: '' });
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
