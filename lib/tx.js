// Extra languages (Albanian, French, Russian, Arabic) are derived from the English content through
// string dictionaries in lib/tx/*.json. Any string without a translation stays English.
import SQ from './tx/sq.json';
import FR from './tx/fr.json';
import RU from './tx/ru.json';
import AR from './tx/ar.json';

export const EXTRA_LOCALES = ['sq', 'fr', 'ru', 'ar'];
const DICT = { sq: SQ, fr: FR, ru: RU, ar: AR };

export function tx(value, locale) {
  const d = DICT[locale];
  if (!d) return value;
  const walk = (v) => {
    if (typeof v === 'string') return d[v] ?? v;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
      const o = {};
      for (const k of Object.keys(v)) o[k] = walk(v[k]);
      return o;
    }
    return v;
  };
  return walk(value);
}

// For maps keyed by locale ({ tr, en, de }): add sq/fr from en (translated)
export function withExtra(map, { slug = false } = {}) {
  if (!map || typeof map !== 'object' || !('en' in map)) return map;
  for (const l of EXTRA_LOCALES) if (!(l in map)) map[l] = slug ? map.en : tx(map.en, l);
  return map;
}
