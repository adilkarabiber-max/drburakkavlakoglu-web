// SEO overrides from the admin panel (site_settings.seo) + the list of all public pages with their default meta.
import { LOCALES, getDict } from './i18n';
import { getHome, PAGE_SLUGS } from './home-content';
import { TREATMENTS, TREATMENT_SLUGS } from './treatments';
import { allProcPaths } from './procedures';
import { filterLanguages } from './site-config';

export const TITLE_SUFFIX = ' | Prof. Dr. Burak Kavlakoğlu';

export function seoPages() {
  const out = [];
  LOCALES.forEach((l) => {
    const d = getDict(l);
    const h = getHome(l);
    out.push({ path: `/${l}`, locale: l, group: 'Ana sayfa', title: d.meta.title, description: d.meta.description, absolute: true });
    out.push({ path: `/${l}/${d.inquiryPath}`, locale: l, group: 'Sayfalar', title: d.form.h + TITLE_SUFFIX, description: d.form.s });
    out.push({ path: `/${l}/${PAGE_SLUGS.about[l]}`, locale: l, group: 'Sayfalar', title: h.nav.about + TITLE_SUFFIX, description: h.about.p });
    out.push({ path: `/${l}/${PAGE_SLUGS.contact[l]}`, locale: l, group: 'Sayfalar', title: h.nav.contact + TITLE_SUFFIX, description: h.free.p });
    Object.keys(TREATMENT_SLUGS).forEach((k) => {
      const c = TREATMENTS[k][l];
      out.push({ path: `/${l}/${TREATMENT_SLUGS[k][l]}`, locale: l, group: 'Tedavi kategorileri', title: c.title + TITLE_SUFFIX, description: c.meta });
    });
    allProcPaths().forEach(({ cat, p }) => {
      out.push({ path: `/${l}/${TREATMENT_SLUGS[cat][l]}/${p.slug[l]}`, locale: l, group: 'İşlem sayfaları', title: p[l].title + TITLE_SUFFIX, description: p[l].meta });
    });
  });
  return out;
}

const clean = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : '');

// Apply admin overrides + language settings to a page's metadata
export function withSeo(meta, path, settings) {
  const o = settings?.seo?.pages?.[path] || {};
  const out = { ...meta };
  const title = clean(o.title, 120);
  const description = clean(o.description, 320);
  if (title) out.title = { absolute: title };
  if (description) out.description = description;
  if (title || description) out.openGraph = { ...(meta.openGraph || {}), ...(title ? { title } : {}), ...(description ? { description } : {}) };
  if (o.noindex || settings?.seo?.noindex_all) out.robots = { index: false, follow: !settings?.seo?.noindex_all };
  if (meta.alternates?.languages) out.alternates = { ...meta.alternates, languages: filterLanguages(meta.alternates.languages, settings) };
  return out;
}
