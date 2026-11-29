import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, getDict, LOCALES } from '@/lib/i18n';
import { getSettings } from '@/lib/settings';
import { withSeo } from '@/lib/seo';
import { localeConfig } from '@/lib/site-config';
import { listPosts, BLOG_TEXT } from '@/lib/blog';
import { HeroLines } from '@/components/Sections';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = BLOG_TEXT[locale];
  const languages = {};
  LOCALES.forEach((l) => (languages[l] = `/${l}/blog`));
  return withSeo({ title: t.h, description: t.lead, alternates: { canonical: `/${locale}/blog`, languages }, openGraph: { title: t.h, description: t.lead } }, `/${locale}/blog`, await getSettings());
}

export default async function BlogIndex({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const settings = await getSettings();
  if (!localeConfig(settings).enabled.includes(locale)) notFound();
  const d = getDict(locale);
  const t = BLOG_TEXT[locale];
  const posts = await listPosts(locale);
  const fmt = new Intl.DateTimeFormat(t.date, { dateStyle: 'long', timeZone: 'Europe/Istanbul' });
  const CAT = d.treatments || {};

  return (
    <>
      <section className="blog-hero">
        <div className="blog-hero-bg" aria-hidden="true"><HeroLines /></div>
        <div className="wrap blog-hero-in">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>{"Prof. Dr. Burak Kavlakoğlu"}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t.h}</span>
          </nav>
          <h1 className="blog-h1">{t.h}</h1>
          <p className="blog-lead">{t.lead}</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          {posts.length ? (
            <div className="blog-grid">
              {posts.map((p) => (
                <Link key={p.id} href={`/${locale}/blog/${p.slug}`} className="blog-card">
                  <div className="blog-card-img">
                    {p.cover_url ? <img src={p.cover_url} alt={p.cover_alt || ''} loading="lazy" /> : <span className="blog-card-ph" aria-hidden="true"><HeroLines /></span>}
                  </div>
                  <div className="blog-card-body">
                    <span className="blog-meta">
                      {p.category && CAT[p.category] ? `${CAT[p.category].n} · ` : ''}
                      <time dateTime={p.published_at}>{fmt.format(new Date(p.published_at))}</time>
                    </span>
                    <h2 className="blog-card-h">{p.title}</h2>
                    {p.excerpt ? <p className="blog-card-p">{p.excerpt}</p> : null}
                    <span className="blog-more">{t.read} →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="blog-empty">{t.empty}</p>
          )}
        </div>
      </section>
    </>
  );
}
