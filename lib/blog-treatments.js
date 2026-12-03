// Blog → treatment pages: which procedure pages a post is about (for the "Related treatments" box).
import { PROCEDURES } from '@/lib/procedures';

export const TREAT_H = {
  tr: 'İlgili tedaviler', en: 'Related treatments', de: 'Passende Behandlungen', es: 'Tratamientos relacionados',
  sq: 'Trajtime të lidhura', fr: 'Traitements associés', ru: 'Связанные методы лечения', ar: 'علاجات ذات صلة',
};

// Patterns per procedure (all languages, lower-case text). Order matters: mini bypass before bypass.
const PATTERNS = [
  ['bariatric', 'mini-bypass', /mini[\s-]?(gastrik |gastric |magen)?bypass|one[\s-]anastomosis|mini[\s-]shunt|мини[\s-]?шунт/],
  ['bariatric', 'bypass', /(?<!mini[\s-]?(gastrik |gastric |magen)?)(gastrik bypass|mide bypass|gastric bypass|magenbypass|bypass gastri|шунтирован|المجازة)/],
  ['bariatric', 'esg', /endosko\w* sleeve|endoscopic sleeve|\besg\b|gastroplast|гастропласт/],
  ['bariatric', 'sleeve', /tüp mide|sleeve gastre|gastric sleeve|schlauchmagen|mide küçültme|рукавн|تكميم/],
  ['bariatric', 'balloon', /mide balon|gastric balloon|magenballon|ballon gastrique|balon\w* gastrik|баллон|بالون/],
  ['bariatric', 'bariclip', /bariclip/],
  ['metabolic', 'transit-bipartition', /transit[\s-]bipartit|транзитн/],
  ['metabolic', 'diabetes', /diyabet|diabet|şeker hastalığı|metabolik cerrahi|metabolic surgery|metabolische|hba1c|insülin direnci|insulin resistance|диабет|السكري/],
  ['oncologic', 'stomach-cancer', /mide kanser|stomach cancer|magenkrebs|cancer de l.estomac|kancer\w* (i |të )?stomak|рак желудка|gastrekto|gastrecto|helikobakter|helicobacter|h\.? ?pylori|\bgist\b|mide polip|stomach polyp/],
  ['oncologic', 'pancreatic-cancer', /pankrea|pancrea|whipple|поджелудоч|البنكرياس/],
];

const PROC_BY_KEY = {};
for (const [cat, list] of Object.entries(PROCEDURES)) for (const p of list) PROC_BY_KEY[p.key] = { cat, p };

function count(re, s) {
  const g = new RegExp(re.source, 'g');
  return (s.match(g) || []).length;
}

// Returns up to `limit` { cat, key } procedure matches, best first.
export function treatmentsForPost(post, limit = 2) {
  const head = `${post.focus_keyword || ''} ${post.title || ''}`.toLocaleLowerCase();
  const body = String(post.body || '').toLocaleLowerCase();
  const scored = PATTERNS.map(([cat, key, re]) => {
    let s = count(re, head) * 5 + Math.min(count(re, body), 4);
    if (post.category && post.category === cat) s += 0.5;
    return { cat, key, s };
  }).filter((x) => x.s >= 2 && PROC_BY_KEY[x.key]);
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map(({ cat, key }) => ({ cat, key, p: PROC_BY_KEY[key].p }));
}
