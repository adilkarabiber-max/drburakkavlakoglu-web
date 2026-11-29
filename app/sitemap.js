import { getDict, SITE_URL } from '@/lib/i18n';
import { PAGE_SLUGS } from '@/lib/home-content';
import { TREATMENT_SLUGS } from '@/lib/treatments';
import { allProcPaths } from '@/lib/procedures';
import { getSettings } from '@/lib/settings';
import { localeConfig } from '@/lib/site-config';
import { allPublished } from '@/lib/blog';
import { LEGAL_SLUGS } from '@/lib/legal';

export default async function sitemap() {
  const now = new Date();
  const settings = await getSettings();
  const { enabled } = localeConfig(settings);
  const seo = settings.seo || {};
  if (seo.noindex_all) return [];
  const pages = [
    { path: () => '', priority: 1, freq: 'weekly' },
    { path: (l) => `/${getDict(l).inquiryPath}`, priority: 0.8, freq: 'monthly' },
    ...Object.keys(TREATMENT_SLUGS).map((k) => ({ path: (l) => `/${TREATMENT_SLUGS[k][l]}`, priority: 0.9, freq: 'monthly' })),
    ...allProcPaths().map(({ cat, p }) => ({ path: (l) => `/${TREATMENT_SLUGS[cat][l]}/${p.slug[l]}`, priority: 0.8, freq: 'monthly' })),
    ...Object.keys(PAGE_SLUGS).map((k) => ({ path: (l) => `/${PAGE_SLUGS[k][l]}`, priority: 0.6, freq: 'monthly' })),
    ...Object.keys(LEGAL_SLUGS).map((k) => ({ path: (l) => `/${LEGAL_SLUGS[k][l]}`, priority: 0.2, freq: 'yearly' })),
  ];
  const entries = [];
  pages.forEach((p) => {
    const languages = {};
    enabled.forEach((l) => {
      languages[l] = `${SITE_URL}/${l}${p.path(l)}`;
    });
    enabled.forEach((l) => {
      if (seo.pages?.[`/${l}${p.path(l)}`]?.noindex) return;
      entries.push({ url: languages[l], lastModified: now, changeFrequency: p.freq, priority: p.priority, alternates: { languages } });
    });
  });
  const posts = await allPublished();
  const withPosts = new Set(posts.map((p) => p.locale));
  enabled.forEach((l) => {
    if (!withPosts.has(l) || seo.pages?.[`/${l}/blog`]?.noindex) return;
    entries.push({ url: `${SITE_URL}/${l}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 });
  });
  posts.forEach((p) => {
    if (p.noindex || !enabled.includes(p.locale)) return;
    entries.push({ url: `${SITE_URL}/${p.locale}/blog/${p.slug}`, lastModified: new Date(p.updated_at || p.published_at), changeFrequency: 'monthly', priority: 0.6 });
  });
  return entries;
}
