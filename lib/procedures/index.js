// Individual procedure pages (one per treatment), grouped by category.
import bariatric from './bariatric';
import metabolic from './metabolic';
import oncologic from './oncologic';
import { TREATMENT_SLUGS } from '@/lib/treatments';
import { tx, withExtra, EXTRA_LOCALES } from '@/lib/tx';

export const PROCEDURES = { bariatric, metabolic, oncologic };
Object.values(PROCEDURES).forEach((list) => list.forEach((p) => {
  withExtra(p.slug, { slug: true });
  for (const l of EXTRA_LOCALES) if (!p[l] && p.en) p[l] = tx(p.en, l);
}));

// Menu order of categories
export const MENU_ORDER = ['bariatric', 'metabolic', 'oncologic'];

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
    stepsH: 'Nasıl yapılır?',
    stepsS: 'Genel akış aşağıdaki gibidir; size özel planı muayene ve tetkiklerden sonra hekiminiz belirler.',
    navSteps: 'Nasıl yapılır',
    navList: 'Tedaviler',
    unsure: 'Emin değilim, hekim önersin',
    listH: 'Bu alandaki tedaviler',
    listS: 'Her tedavinin nasıl yapıldığını, kimlere uygun olduğunu ve risklerini ayrı sayfada anlattık.',
    relatedH: 'Bu alandaki diğer tedaviler',
    overview: 'Genel bakış',
    more: 'Detaylar',
  },
  en: {
    stepsH: 'How is it done?',
    stepsS: 'The general course; your personal plan is set by your doctor after examination and tests.',
    navSteps: 'How it works',
    navList: 'Treatments',
    unsure: 'Not sure yet – doctor’s advice',
    listH: 'Treatments in this area',
    listS: 'Each treatment has its own page explaining how it is done, who it suits and its risks.',
    relatedH: 'Other treatments in this area',
    overview: 'Overview',
    more: 'Details',
  },
  de: {
    stepsH: 'Wie läuft es ab?',
    stepsS: 'Der grobe Ablauf – Ihren persönlichen Plan legt Ihr Arzt nach Untersuchung und Befunden fest.',
    navSteps: 'Ablauf',
    navList: 'Behandlungen',
    unsure: 'Noch unsicher – ärztliche Empfehlung',
    listH: 'Behandlungen in diesem Bereich',
    listS: 'Ablauf, Eignung und Risiken jeder Behandlung erklären wir auf einer eigenen Seite.',
    relatedH: 'Weitere Behandlungen in diesem Bereich',
    overview: 'Überblick',
    more: 'Details',
  },
};

withExtra(PL);
