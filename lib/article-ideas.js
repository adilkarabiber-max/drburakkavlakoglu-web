import { seedGroups, splitByPurpose, kwPurpose, blogCoverage } from '@/lib/seo-keywords';
import { kwMetric } from '@/lib/kw-volumes';

// SEO keywords (Turkish + English) that no article targets yet, highest search volume first.
export function articleIdeas(savedGroups, posts, limit = 8) {
  const groups = Array.isArray(savedGroups) ? splitByPurpose(savedGroups) : seedGroups();
  const seen = new Set();
  const out = [];
  groups
    .filter((g) => ['tr', 'en'].includes(g.locale) && g.location !== 'marka' && kwPurpose(g) !== 'ads')
    .forEach((g) => (g.keywords || []).forEach((kw) => {
      const key = `${g.locale}|${kw.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      const mine = posts.filter((p) => p.locale === g.locale);
      const cov = blogCoverage(kw, mine);
      if (cov.full.length) return;
      const m = kwMetric(g.locale, kw);
      out.push({ kw, locale: g.locale, category: g.category || null, volume: m?.volume || 0, partial: cov.part.length > 0, info: g.purpose === 'seo' && /bilgi/i.test(g.name) });
    }));
  return out
    .sort((a, b) => (a.locale === b.locale ? 0 : a.locale === 'tr' ? -1 : 1) || b.volume - a.volume || Number(b.info) - Number(a.info))
    .slice(0, limit);
}
