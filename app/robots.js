import { SITE_URL } from '@/lib/i18n';
import { getSettings } from '@/lib/settings';

export default async function robots() {
  const s = await getSettings();
  if (s.seo?.noindex_all) {
    // Admin → SEO: "Arama motorlarından gizle" (e.g. before launch)
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/bakim'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
