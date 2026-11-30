// Google Ads Keyword Planner – average monthly searches (Nov 2025 – Oct 2026), fetched 25 Nov 2026 (extended 27 Nov 2026).
// de: Germany + Austria + Switzerland · tr_de: Germany (Turkish-language searches) · tr: Türkiye · en: United Kingdom + Ireland. All languages, Google Search.
// [volume, competition]  volume null = no measurable volume; competition low | mid | high (Google Ads bidding, not SEO difficulty).
export const KW_SOURCE = {
  date: '2026-11-25',
  range: 'Kas 2025 – Eki 2026',
  markets: { tr: 'Türkiye', en: 'Birleşik Krallık, İrlanda', de: 'Almanya, Avusturya, İsviçre', tr_de: 'Almanya (Türkçe aramalar)' },
};

export const KW_VOLUMES = {
  de: {
    "adipositas op": [210, "mid"],
    "adipositas op ausland": [null, null],
    "adipositas op türkei": [null, null],
    "leben nach schlauchmagen": [null, null],
    "magen op türkei": [390, "high"],
    "magenballon": [4400, "mid"],
    "magenballon ausland": [70, "high"],
    "magenballon erfahrungen": [720, "mid"],
    "magenballon türkei": [70, "high"],
    "magenballon türkei erfahrungen": [10, "low"],
    "magenbypass": [14800, "low"],
    "magenbypass ausland": [10, "high"],
    "magenbypass oder schlauchmagen": [480, "mid"],
    "magenbypass türkei": [50, "high"],
    "magenbypass türkei erfahrungen": [null, null],
    "magenverkleinerung": [6600, "mid"],
    "magenverkleinerung ausland": [20, "high"],
    "magenverkleinerung erfahrungen türkei": [null, null],
    "magenverkleinerung türkei": [590, "mid"],
    "mini bypass": [170, "low"],
    "mini bypass türkei": [null, null],
    "schlauchmagen": [5400, "low"],
    "schlauchmagen ausland": [null, null],
    "schlauchmagen ernährung": [90, "high"],
    "schlauchmagen op türkei": [170, "mid"],
    "schlauchmagen revision": [10, "low"],
    "schlauchmagen revision türkei": [null, null],
    "schlauchmagen risiken": [30, "low"],
    "schlauchmagen türkei": [40, "high"],
    "schlauchmagen türkei erfahrungen": [10, "high"],
    "schlauchmagen voraussetzungen": [10, "mid"],
  },
  // Türkiye
  tr: {
    "mide balonu": [5400, "mid"],
    "mide bypass": [210, "low"],
    "mide küçültme ameliyatı": [3600, "mid"],
    "mini bypass": [40, "low"],
    "obezite ameliyatı": [210, "mid"],
    "obezite cerrahisi": [880, "mid"],
    "tüp mide": [1900, "low"],
    "tüp mide ameliyatı": [null, null],
    "tüp mide revizyon": [10, "high"],
    "tüp mide sonrası beslenme": [170, "low"],
  },
  en: {
    "bariatric surgery": [9900, "low"],
    "bariatric surgery abroad": [10, "high"],
    "bariatric surgery turkey": [110, "high"],
    "bmi for weight loss surgery": [20, "mid"],
    "gastric balloon": [2400, "mid"],
    "gastric balloon recovery": [10, "low"],
    "gastric balloon turkey": [140, "high"],
    "gastric bypass": [9900, "mid"],
    "gastric bypass abroad": [20, "high"],
    "gastric bypass turkey": [110, "high"],
    "gastric sleeve": [12100, "mid"],
    "gastric sleeve abroad": [30, "high"],
    "gastric sleeve diet": [90, "high"],
    "gastric sleeve recovery": [90, "low"],
    "gastric sleeve revision": [50, "mid"],
    "gastric sleeve revision turkey": [10, "high"],
    "gastric sleeve risks": [70, "low"],
    "gastric sleeve turkey": [720, "high"],
    "gastric sleeve turkey reviews": [20, "high"],
    "mini gastric bypass": [480, "mid"],
    "mini gastric bypass turkey": [10, null],
    "weight loss surgery": [2400, "high"],
    "weight loss surgery abroad": [30, "high"],
    "weight loss surgery turkey": [260, "high"],
  },
  // Searches made from Germany (Turkish keywords; terms shared with German left empty)
  tr_de: {
    "mide balonu": [140, "low"],
    "mide bypass": [10, "low"],
    "mide küçültme ameliyatı": [90, "mid"],
    "mini bypass": [null, null],
    "obezite ameliyatı": [10, null],
    "obezite cerrahisi": [10, "mid"],
    "tüp mide": [70, "low"],
    "tüp mide ameliyatı": [null, null],
    "tüp mide revizyon": [10, null],
    "tüp mide sonrası beslenme": [10, "low"],
  }
};

const norm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/i̇/g, 'i').replace(/[-–]/g, ' ').replace(/\s+/g, ' ').trim();

export function kwMetric(locale, kw) {
  const m = KW_VOLUMES[locale];
  if (!m) return null;
  const hit = m[norm(kw)] ?? m[String(kw || '').toLowerCase().replace(/[-–]/g, ' ').replace(/\s+/g, ' ').trim()];
  return hit ? { volume: hit[0], competition: hit[1] } : null;
}

export const COMP_LABEL = { low: 'Düşük', mid: 'Orta', high: 'Yüksek' };
