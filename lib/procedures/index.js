// Individual procedure pages (one per treatment), grouped by category.
import bariatric from './bariatric';
import plastic from './plastic';
import hair from './hair';
import dental from './dental';
import eye from './eye';
import face from './face';
import { TREATMENT_SLUGS } from '@/lib/treatments';
import esBariatric from '@/lib/es/proc-bariatric';
import esPlastic from '@/lib/es/proc-plastic';
import esHair from '@/lib/es/proc-hair';
import esDental from '@/lib/es/proc-dental';
import esEye from '@/lib/es/proc-eye';
import esFace from '@/lib/es/proc-face';

export const PROCEDURES = { bariatric, plastic, hair, dental, eye, face };

// Spanish (es) content lives in lib/es/proc-*.js, keyed by procedure key.
const ES = { bariatric: esBariatric, plastic: esPlastic, hair: esHair, dental: esDental, eye: esEye, face: esFace };
Object.keys(PROCEDURES).forEach((cat) => {
  PROCEDURES[cat].forEach((p) => {
    const e = ES[cat][p.key];
    if (!e) return;
    const { slug, ...rest } = e;
    p.slug.es = slug;
    p.es = rest;
  });
});

// Menu order of categories
export const MENU_ORDER = ['plastic', 'hair', 'bariatric', 'dental', 'face', 'eye'];

export function procHref(locale, cat, key) {
  const p = PROCEDURES[cat].find((x) => x.key === key);
  return `/${locale}/${TREATMENT_SLUGS[cat][locale]}/${p.slug[locale]}`;
}

export function findProc(cat, locale, sub) {
  return (PROCEDURES[cat] || []).find((x) => x.slug[locale] === sub) || null;
}

export function allProcPaths() {
  const out = [];
  Object.keys(PROCEDURES).forEach((cat) => {
    PROCEDURES[cat].forEach((p) => out.push({ cat, p }));
  });
  return out;
}

// Labels used only on procedure pages / procedure lists
export const PL = {
  tr: {
    stepsH: 'İşlem nasıl yapılır?',
    stepsS: 'Genel akış aşağıdaki gibidir; size özel planı, belgelerinizi inceleyen doktor belirler.',
    navSteps: 'Nasıl yapılır',
    navList: 'Tedaviler',
    unsure: 'Emin değilim, doktor önersin',
    listH: 'Bu alandaki tüm tedaviler',
    listS: 'Her tedavi için süreç, kalış süresi, iyileşme ve riskleri ayrı sayfada anlattık.',
    relatedH: 'Bu alandaki diğer tedaviler',
    overview: 'Genel bakış',
    more: 'Detaylar',
  },
  de: {
    stepsH: 'So läuft der Eingriff ab',
    stepsS: 'Der grobe Ablauf – Ihren persönlichen Plan legt die Ärztin oder der Arzt nach Prüfung Ihrer Unterlagen fest.',
    navSteps: 'Ablauf',
    navList: 'Behandlungen',
    unsure: 'Noch unsicher – ärztliche Empfehlung',
    listH: 'Alle Behandlungen in diesem Bereich',
    listS: 'Ablauf, Aufenthalt, Genesung und Risiken erklären wir für jede Behandlung auf einer eigenen Seite.',
    relatedH: 'Weitere Behandlungen in diesem Bereich',
    overview: 'Überblick',
    more: 'Details',
  },
  en: {
    stepsH: 'How the procedure works',
    stepsS: 'The general flow; your personal plan is set by the doctor after reviewing your documents.',
    navSteps: 'How it works',
    navList: 'Treatments',
    unsure: 'Not sure yet – doctor’s advice',
    listH: 'All treatments in this area',
    listS: 'Each treatment has its own page covering the process, stay, recovery and risks.',
    relatedH: 'Other treatments in this area',
    overview: 'Overview',
    more: 'Details',
  },
  es: {
    stepsH: 'Cómo se realiza el procedimiento',
    stepsS: 'El desarrollo general; su plan personal lo fija el médico tras revisar sus documentos.',
    navSteps: 'Cómo se hace',
    navList: 'Tratamientos',
    unsure: 'Aún no lo sé – que recomiende el médico',
    listH: 'Todos los tratamientos de esta área',
    listS: 'Cada tratamiento tiene su propia página con el proceso, la estancia, la recuperación y los riesgos.',
    relatedH: 'Otros tratamientos de esta área',
    overview: 'Resumen',
    more: 'Detalles',
  },
};
