// Individual procedure page, e.g. /tr/plastik-cerrahi/karin-germe
import { notFound } from 'next/navigation';
import { formProps } from '@/components/Sections';
import TreatmentPage from '@/components/TreatmentPage';
import { isLocale, getDict, LOCALES, SITE_URL } from '@/lib/i18n';
import { getHome, residenceOptions } from '@/lib/home-content';
import { getSettings } from '@/lib/settings';
import { withSeo } from '@/lib/seo';
import { TREATMENT_SLUGS, treatmentKeyFromSlug } from '@/lib/treatments';
import { findProc } from '@/lib/procedures';

function resolve(locale, slug, sub) {
  if (!isLocale(locale)) return null;
  const k = treatmentKeyFromSlug(locale, slug);
  if (!k) return null;
  const proc = findProc(k, locale, sub);
  return proc ? { k, proc } : null;
}

export async function generateMetadata({ params }) {
  const { locale, slug, sub } = await params;
  const r = resolve(locale, slug, sub);
  if (!r) return {};
  const c = r.proc[locale];
  const languages = {};
  LOCALES.forEach((l) => {
    languages[l] = `/${l}/${TREATMENT_SLUGS[r.k][l]}/${r.proc.slug[l]}`;
  });
  return withSeo(
    {
      title: c.title,
      description: c.meta,
      alternates: { canonical: `/${locale}/${slug}/${sub}`, languages },
      openGraph: { title: c.title, description: c.meta },
    },
    `/${locale}/${slug}/${sub}`,
    await getSettings(),
  );
}

export default async function ProcedurePage({ params }) {
  const { locale, slug, sub } = await params;
  const r = resolve(locale, slug, sub);
  if (!r) notFound();
  const { k, proc } = r;
  const c = proc[locale];
  const d = getDict(locale);
  const h = getHome(locale);
  const settings = await getSettings();
  const fp = formProps(locale, d, h, residenceOptions(locale));
  const base = `${SITE_URL}/${locale}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: c.title,
      description: c.meta,
      inLanguage: locale,
      url: `${base}/${slug}/${sub}`,
      about: { '@type': 'MedicalProcedure', name: c.name, howPerformed: (c.steps || []).map(([n, x]) => `${n}: ${x}`).join(' ') },
    },
    (c.faq || []).length && {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Prof. Dr. Burak Kavlakoğlu', item: base },
        { '@type': 'ListItem', position: 2, name: d.treatments[k].n, item: `${base}/${slug}` },
        { '@type': 'ListItem', position: 3, name: c.name, item: `${base}/${slug}/${sub}` },
      ],
    },
  ].filter(Boolean);
  return (
    <>
      <TreatmentPage k={k} locale={locale} d={d} h={h} fp={fp} settings={settings} proc={proc} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
