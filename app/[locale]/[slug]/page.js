import AskForm from '@/components/AskForm';
import CertGallery from '@/components/CertGallery';
import { notFound } from 'next/navigation';
import InquiryForm from '@/components/InquiryForm';
import Icon from '@/components/Icon';
import { WhyUs, Quality, ContactV, formProps, VideoSection } from '@/components/Sections';
import { isLocale, getDict, LOCALES, CATEGORY_KEYS } from '@/lib/i18n';
import { getHome, PAGE_SLUGS, pageKeyFromSlug, residenceOptions } from '@/lib/home-content';
import { getBio } from '@/lib/bio';
import { listFaq } from '@/lib/faq';
import { PUBLICATIONS } from '@/lib/publications';
import { getSettings, whatsappNumber } from '@/lib/settings';
import { withSeo } from '@/lib/seo';
import TreatmentPage from '@/components/TreatmentPage';
import MediaGallery from '@/components/MediaGallery';
import { MEDIA_T, MEDIA_GROUPS } from '@/lib/media';
import LegalPage from '@/components/LegalPage';
import { LEGAL_SLUGS, LEGAL_TITLES, legalKeyFromSlug } from '@/lib/legal';
import { TREATMENTS, TREATMENT_SLUGS, treatmentKeyFromSlug } from '@/lib/treatments';

function resolve(locale, slug) {
  const d = getDict(locale);
  if (slug === d.inquiryPath) return 'inquiry';
  const tk = treatmentKeyFromSlug(locale, slug);
  if (tk) return `t:${tk}`;
  const lk = legalKeyFromSlug(locale, slug);
  if (lk) return `l:${lk}`;
  return pageKeyFromSlug(locale, slug);
}

function slugFor(key, l) {
  if (key === 'inquiry') return getDict(l).inquiryPath;
  if (key.startsWith('t:')) return TREATMENT_SLUGS[key.slice(2)][l];
  if (key.startsWith('l:')) return LEGAL_SLUGS[key.slice(2)][l];
  return PAGE_SLUGS[key][l];
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const key = resolve(locale, slug);
  if (!key) return {};
  const d = getDict(locale);
  const h = getHome(locale);
  const languages = {};
  LOCALES.forEach((l) => {
    languages[l] = `/${l}/${slugFor(key, l)}`;
  });
  if (key.startsWith('t:')) {
    const c = TREATMENTS[key.slice(2)][locale];
    return withSeo({ title: c.title, description: c.meta, alternates: { canonical: `/${locale}/${slug}`, languages }, openGraph: { title: c.title, description: c.meta } }, `/${locale}/${slug}`, await getSettings());
  }
  if (key.startsWith('l:')) {
    const t = LEGAL_TITLES[key.slice(2)][locale];
    return withSeo({ title: t, description: t, alternates: { canonical: `/${locale}/${slug}`, languages } }, `/${locale}/${slug}`, await getSettings());
  }
  const meta = {
    inquiry: { title: d.form.h, description: d.form.s },
    about: { title: h.nav.about, description: h.about.p },
    contact: { title: h.nav.contact, description: h.free.p },
    faq: { title: d.faq.h, description: d.faq.items[0][1] },
    media: { title: MEDIA_T[locale].h, description: MEDIA_T[locale].lead },
  }[key];
  return withSeo({ ...meta, alternates: { canonical: `/${locale}/${slug}`, languages } }, `/${locale}/${slug}`, await getSettings());
}

export default async function SlugPage({ params, searchParams }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const key = resolve(locale, slug);
  if (!key) notFound();
  const d = getDict(locale);
  const h = getHome(locale);

  if (key === 'inquiry') {
    const sp = (await searchParams) || {};
    const initialCategory = CATEGORY_KEYS.includes(sp.t) ? sp.t : 'bariatric';
    const treatmentNames = {};
    CATEGORY_KEYS.forEach((k) => {
      treatmentNames[k] = d.treatments[k].n;
    });
    return (
      <section className="sec sec--soft">
        <div className="wrap grid g2 inquiry">
          <div className="stack-lg">
            <span className="eyebrow">{d.form.eyebrow}</span>
            <h1 className="h1 h1--sm">{d.form.h}</h1>
            <p className="lead">{d.form.s}</p>
            <ul className="checks">
              {d.form.why.map((w) => (
                <li key={w}>
                  <Icon name="check" strokeWidth={3} /> {w}
                </li>
              ))}
            </ul>
          </div>
          <InquiryForm
            locale={locale}
            t={d.form}
            countries={d.countries}
            treatmentNames={treatmentNames}
            initialCategory={initialCategory}
          />
        </div>
      </section>
    );
  }

  const settings = await getSettings();
  const wa = whatsappNumber(settings);

  if (key.startsWith('l:')) return <LegalPage k={key.slice(2)} locale={locale} settings={settings} />;

  if (key.startsWith('t:')) {
    const k = key.slice(2);
    const c = TREATMENTS[k][locale];
    const fp = formProps(locale, d, h, residenceOptions(locale));
    const ld = [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Prof. Dr. Burak Kavlakoğlu', item: `/${locale}` },
          { '@type': 'ListItem', position: 2, name: d.treatments[k].n, item: `/${locale}/${slug}` },
        ],
      },
    ];
    return (
      <>
        <TreatmentPage k={k} locale={locale} d={d} h={h} fp={fp} settings={settings} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </>
    );
  }

  if (key === 'contact') {
    const fp = formProps(locale, d, h, residenceOptions(locale));
    return (
      <>
        <ContactV locale={locale} d={d} h={h} fp={fp} settings={settings} wa={wa} headingTag="h1" />
      </>
    );
  }

  if (key === 'media') {
    const t = MEDIA_T[locale];
    const groups = MEDIA_GROUPS.map((g) => ({
      key: g.key,
      title: g.t[locale] || g.t.en,
      items: g.items.map((x) => ({ src: `/img/media/${x.f}.webp`, thumb: `/img/media/${x.f}-sm.webp`, caption: x[locale] || x.en })),
    }));
    return (
      <>
        <section className="pagehead">
          <div className="wrap stack-lg">
            <span className="eyebrow">{t.eyebrow}</span>
            <h1 className="h1">{t.h}</h1>
            <p className="lead">{t.lead}</p>
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <MediaGallery groups={groups} t={t} />
          </div>
        </section>
        <VideoSection locale={locale} />
      </>
    );
  }

  if (key === 'faq') {
    const extra = await listFaq(locale);
    const seen = new Set(d.faq.items.map(([q]) => q.trim().toLocaleLowerCase('tr')));
    const items = [...d.faq.items, ...extra.filter((f) => !seen.has(f.question.trim().toLocaleLowerCase('tr'))).map((f) => [f.question, f.answer])];
    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    };
    return (
      <>
        <section className="pagehead">
          <div className="wrap stack-lg">
            <h1 className="h1">{d.faq.h}</h1>
          </div>
        </section>
        <section className="sec">
          <div className="wrap faq-page">
            <AskForm locale={locale} f={d.form} />
            <div>
              {items.map(([q, a]) => (
                <details key={q} className="faq">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
            <p className="tp-disc">{d.footer.facil}</p>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </>
    );
  }

  // about (biography)
  const bio = getBio(locale);
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: 'Prof. Dr. Burak Kavlakoğlu',
    medicalSpecialty: ['Surgical', 'Oncologic'],
    address: { '@type': 'PostalAddress', addressLocality: 'İstanbul', addressCountry: 'TR' },
  };
  return (
    <>
      <section className="pagehead">
        <div className="wrap stack-lg">
          <span className="eyebrow">{bio.eyebrow}</span>
          <h1 className="h1">{bio.h}</h1>
          <p className="lead">{bio.role}</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap bio-wrap">
          <div className="bio-card bio-intro">
            <div className="bio-photos">
              <img className="bio-ph-main" src="/img/doctor-suit.webp" alt="Prof. Dr. Burak Kavlakoğlu" width="331" height="447" />
              <img className="bio-ph-inset" src="/img/doctor-surgery.webp" alt="" width="332" height="447" loading="lazy" />
            </div>
            <div className="bio-intro-txt">
              <p className="lead" style={{ margin: 0 }}>{h.about.p}</p>
              {h.about.quote ? <blockquote className="whyus-quote"><p>{h.about.quote}</p><cite>Prof. Dr. Burak Kavlakoğlu</cite></blockquote> : null}
            </div>
          </div>
          <div className="bio-card">
            <h2 className="h2">{bio.areasH}</h2>
            <ul className="bio-areas">{bio.areas.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="bio-card">
            <h2 className="h2">{bio.careerH}</h2>
            <ol className="bio-tl">
              {bio.jobs.map((j) => (
                <li key={j.title}>
                  <span className="bio-tl-when">{j.when}</span>
                  <strong>{j.title}</strong>
                  {j.detail ? <p>{j.detail}</p> : null}
                </li>
              ))}
            </ol>
          </div>
          <div className="bio-card">
            <h2 className="h2">{bio.titlesH}</h2>
            <ul className="bio-areas">{bio.titles.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="bio-card">
            <h2 className="h2">{bio.actsH}</h2>
            <ul className="bio-areas">{bio.acts.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="bio-card">
            <h2 className="h2">{bio.adminH}</h2>
            <ul className="bio-areas">{bio.admin.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <Quality h={h} card />
          <CertGallery locale={locale} />
          <div className="bio-card">
            <h2 className="h2">{bio.pubH}</h2>
            <p className="lead">{bio.pubS}</p>
            <div className="bio-pubs">
              {PUBLICATIONS.map((g, i) => (
                <details key={g.key} open={i === 0}>
                  <summary>{g[locale] || g.en} <span>{g.items.length}</span></summary>
                  <ol>{g.items.map((x) => <li key={x}>{x}</li>)}</ol>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
      <VideoSection locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
    </>
  );
}
