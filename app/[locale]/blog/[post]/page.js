import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, getDict, SITE_URL } from '@/lib/i18n';
import { getSettings } from '@/lib/settings';
import { withSeo } from '@/lib/seo';
import { localeConfig } from '@/lib/site-config';
import { getPost, relatedPosts, BLOG_TEXT, RELATED_H, readingMinutes } from '@/lib/blog';
import { treatmentHref } from '@/lib/treatments';
import Markdown from '@/components/Markdown';
import Icon from '@/components/Icon';
import { procHref, PL } from '@/lib/procedures';
import { treatmentsForPost, TREAT_H } from '@/lib/blog-treatments';
import { HeroLines, formProps } from '@/components/Sections';
import HeroForm from '@/components/HeroForm';
import { getHome, residenceOptions } from '@/lib/home-content';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { locale, post: slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getPost(locale, slug);
  if (!p) return {};
  const title = p.meta_title || `${p.title} – Prof. Dr. Burak Kavlakoğlu`;
  const description = p.meta_description || p.excerpt || '';
  const path = `/${locale}/blog/${p.slug}`;
  const meta = {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: 'article', title, description, publishedTime: p.published_at, modifiedTime: p.updated_at, ...(p.cover_url ? { images: [{ url: p.cover_url, alt: p.cover_alt || '' }] } : {}) },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
  };
  return withSeo(meta, path, await getSettings());
}

export default async function BlogPost({ params }) {
  const { locale, post: slug } = await params;
  if (!isLocale(locale)) notFound();
  const settings = await getSettings();
  if (!localeConfig(settings).enabled.includes(locale)) notFound();
  const p = await getPost(locale, slug);
  if (!p) notFound();
  const d = getDict(locale);
  const t = BLOG_TEXT[locale];
  const fmt = new Intl.DateTimeFormat(t.date, { dateStyle: 'long', timeZone: 'Europe/Istanbul' });
  const updated = p.updated_at && new Date(p.updated_at) - new Date(p.published_at) > 86400000;
  const fp = formProps(locale, d, getHome(locale), residenceOptions(locale));
  const more = await relatedPosts(p, 3);
  const pl = PL[locale] || PL.en;
  const treats = treatmentsForPost(p, 2);
  // Category overview card: the post's category, else the category of the best-matching procedure
  const treatCat = [p.category, treats[0]?.cat].find((c) => c && d.treatments?.[c]) || null;
  const cat = p.category && d.treatments?.[p.category] ? { name: d.treatments[p.category].n, href: treatmentHref(locale, p.category) } : null;
  const url = `${SITE_URL}/${locale}/blog/${p.slug}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.meta_description || p.excerpt || undefined,
        datePublished: p.published_at,
        dateModified: p.updated_at || p.published_at,
        inLanguage: locale,
        mainEntityOfPage: url,
        ...(p.cover_url ? { image: p.cover_url } : {}),
        author: { '@type': 'Physician', name: 'Prof. Dr. Burak Kavlakoğlu', url: SITE_URL },
        publisher: { '@type': 'Physician', name: 'Prof. Dr. Burak Kavlakoğlu', url: SITE_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Prof. Dr. Burak Kavlakoğlu', item: `${SITE_URL}/${locale}` },
          { '@type': 'ListItem', position: 2, name: t.h, item: `${SITE_URL}/${locale}/blog` },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <section className="blog-hero blog-hero--post">
        <div className="blog-hero-bg" aria-hidden="true"><HeroLines /></div>
        <div className="wrap blog-hero-in">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>{"Prof. Dr. Burak Kavlakoğlu"}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${locale}/blog`}>{t.h}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{p.title}</span>
          </nav>
          <h1 className="blog-h1">{p.title}</h1>
          <p className="blog-meta blog-meta--light">
            {cat ? <><Link href={cat.href}>{cat.name}</Link> · </> : null}
            <time dateTime={p.published_at}>{fmt.format(new Date(p.published_at))}</time>
            {updated ? <> · {t.updated} <time dateTime={p.updated_at}>{fmt.format(new Date(p.updated_at))}</time></> : null}
            {' · '}{readingMinutes(p.body)} {t.min}
          </p>
        </div>
      </section>
      <article className="sec blog-article">
        <div className="wrap blog-wrap">
          {p.cover_url ? <img className="blog-cover" src={p.cover_url} alt={p.cover_alt || ''} /> : null}
          {p.excerpt ? <p className="blog-excerpt">{p.excerpt}</p> : null}
          <Markdown source={p.body} className="prose blog-prose" />
          {treats.length || treatCat ? (
            <aside className="blog-treat stack-lg" aria-label={TREAT_H[locale] || TREAT_H.en}>
              <h2 className="h3">{TREAT_H[locale] || TREAT_H.en}</h2>
              <div className="tp-procs">
                {treats.map(({ cat: c, key, p: pr }) => (
                  <Link key={key} href={procHref(locale, c, key)} className="tp-proc">
                    <strong>{pr[locale]?.name || pr.en?.name}</strong>
                    <span className="tp-proc-more">{pl.more} <Icon name="arrow" size={15} /></span>
                  </Link>
                ))}
                {treatCat ? (
                  <Link href={treatmentHref(locale, treatCat)} className="tp-proc">
                    <strong>{d.treatments[treatCat].n}</strong>
                    <span className="tp-proc-more">{pl.overview} <Icon name="arrow" size={15} /></span>
                  </Link>
                ) : null}
              </div>
            </aside>
          ) : null}
          <Link href={`/${locale}/blog`} className="blog-back">← {t.back}</Link>
        </div>
      </article>
      <section className="sec sec--soft blog-form" id="contact">
        <div className="wrap contact">
          <div className="contact-copy">
            <h2 className="h2">{t.formH}</h2>
            <p className="lead">{t.formP}</p>
            <ul className="blog-form-points">
              {t.points.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          <HeroForm {...fp} idp="bf" initialCategory={p.category || ''} />
        </div>
      </section>
      {more.length ? (
        <section className="sec">
          <div className="wrap">
            <h2 className="h2">{RELATED_H[locale] || RELATED_H.en}</h2>
            <div className="blog-grid">
              {more.map((x) => (
                <Link key={x.id} href={`/${locale}/blog/${x.slug}`} className="blog-card">
                  <div className="blog-card-img">
                    {x.cover_url ? <img src={x.cover_url} alt={x.cover_alt || ''} loading="lazy" /> : <span className="blog-card-ph" aria-hidden="true"><HeroLines /></span>}
                  </div>
                  <div className="blog-card-body">
                    <span className="blog-meta"><time dateTime={x.published_at}>{fmt.format(new Date(x.published_at))}</time></span>
                    <h2 className="blog-card-h">{x.title}</h2>
                    <span className="blog-more">{t.read} →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
