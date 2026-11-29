// SEO score (0–100) for site pages and blog posts, shown in the admin.
import { titleCheck, descCheck } from './seo-check';
import { parseBlocks } from '@/components/Markdown';
import { slugify, wordCount } from './blog';

const toneScore = (t) => (t === 'ok' ? 1 : t === 'warn' ? 0.5 : 0);
const norm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/i̇/g, 'i').replace(/ı/g, 'i').replace(/[-–_]/g, ' ').replace(/\s+/g, ' ').trim();

export function scoreTone(n) {
  if (n >= 80) return 'ok';
  if (n >= 50) return 'warn';
  return 'bad';
}

function total(items) {
  const max = items.reduce((n, i) => n + i.max, 0);
  const got = items.reduce((n, i) => n + i.pts, 0);
  const score = max ? Math.round((got / max) * 100) : 0;
  return { score, tone: scoreTone(score), items };
}

// Keyword coverage weight: exact in title 1, exact in description .6, words scattered .15, missing 0
function kwWeight(c) {
  if (!c) return 0;
  if (c.text === 'Başlıkta') return 1;
  if (c.text === 'Açıklamada') return 0.6;
  if (c.tone === 'warn') return 0.15;
  return 0;
}

// Site-wide factors that affect every page
export function siteFactors({ maintenance = false, hidden = false, siteUrl = '' } = {}) {
  const host = String(siteUrl).replace(/^https?:\/\//, '').split('/')[0];
  const ownDomain = !!host && !/\.vercel\.app$|localhost/.test(host);
  return [
    { key: 'maint', label: 'Bakım modu', ok: !maintenance, value: maintenance ? 'Açık – Google sayfalara erişemiyor' : 'Kapalı' },
    { key: 'hidden', label: 'Arama motorlarından gizleme', ok: !hidden, value: hidden ? 'Açık' : 'Kapalı' },
    { key: 'domain', label: 'Alan adı', ok: ownDomain, value: host || '—' },
  ];
}

// p: { tc, dc, o: {noindex}, off, dupTitle, dupDesc }, kw: [{ c, m: {volume} }], site: siteFactors()
export function pageScore(p, kw = [], site = []) {
  const bad = (k) => site.some((f) => f.key === k && !f.ok);
  const blocked = bad('maint') || bad('hidden') || p.o?.noindex || p.off;
  const w = kw.map((r) => Math.max(10, r.m?.volume || 0));
  const sum = w.reduce((a, b) => a + b, 0);
  const got = kw.reduce((a, r, i) => a + w[i] * kwWeight(r.c), 0);
  const items = [
    { key: 'title', label: 'Başlık uzunluğu', max: 15, pts: p.tc?.tone === 'ok' ? 15 : p.tc?.tone === 'warn' ? 7 : 0 },
    { key: 'desc', label: 'Açıklama uzunluğu', max: 10, pts: p.dc?.tone === 'ok' ? 10 : p.dc?.tone === 'warn' ? 5 : 0 },
    { key: 'uniq', label: 'Benzersiz başlık/açıklama', max: 10, pts: (p.dupTitle ? 0 : 5) + (p.dupDesc ? 0 : 5) },
    { key: 'index', label: 'Google erişimi', max: 20, pts: blocked ? 0 : 20 },
    { key: 'domain', label: 'Alan adı', max: 10, pts: bad('domain') ? 0 : 10 },
    { key: 'tech', label: 'Teknik etiketler', max: 5, pts: 5 },
    { key: 'kw', label: kw.length ? 'Hedef kelimeler' : 'Hedef kelime yok', max: 30, pts: sum ? 30 * (got / sum) : 0 },
  ];
  return total(items);
}

export function blogScore(post) {
  const title = post.meta_title || post.title || '';
  const desc = post.meta_description || post.excerpt || '';
  const kw = norm(post.focus_keyword);
  const blocks = parseBlocks(post.body);
  const firstP = blocks.find((b) => b.t === 'p')?.text || '';
  const heads = blocks.filter((b) => b.t === 'h2' || b.t === 'h3');
  const words = wordCount(post.body);
  const kwWords = kw.split(' ').filter((w) => w.length > 2);
  const has = (s) => {
    if (!kw) return false;
    const t = norm(s);
    return t.includes(kw) || (kwWords.length > 1 && kwWords.every((w) => t.includes(w)));
  };
  const slugHas = !!kw && slugify(kw, post.locale).split('-').filter((t) => t.length > 2).every((t) => String(post.slug || '').includes(t));
  const items = [
    { key: 'title', label: 'Başlık uzunluğu', max: 10, pts: 10 * toneScore(titleCheck(title).tone) },
    { key: 'desc', label: 'Açıklama uzunluğu', max: 10, pts: 10 * toneScore(descCheck(desc).tone) },
    { key: 'kw', label: 'Odak kelime', max: 5, pts: kw ? 5 : 0 },
    { key: 'kwTitle', label: 'Başlıkta odak kelime', max: 10, pts: has(title) || has(post.title) ? 10 : 0 },
    { key: 'kwDesc', label: 'Açıklamada odak kelime', max: 5, pts: has(desc) ? 5 : 0 },
    { key: 'kwSlug', label: 'Adreste odak kelime', max: 5, pts: slugHas ? 5 : 0 },
    { key: 'kwFirst', label: 'Girişte odak kelime', max: 10, pts: has(firstP) ? 10 : 0 },
    { key: 'kwHead', label: 'Ara başlıkta odak kelime', max: 5, pts: heads.some((h) => has(h.text)) ? 5 : 0 },
    { key: 'len', label: `Uzunluk (${words} kelime)`, max: 15, pts: words >= 800 ? 15 : words >= 400 ? 8 : 0 },
    { key: 'heads', label: 'Ara başlıklar', max: 5, pts: heads.length >= 2 ? 5 : heads.length ? 2 : 0 },
    { key: 'link', label: 'Site içi bağlantı', max: 5, pts: /\]\(\/(?!\/)/.test(post.body || '') ? 5 : 0 },
    { key: 'cover', label: 'Kapak görseli', max: 5, pts: post.cover_url ? (post.cover_alt ? 5 : 2) : 0 },
    { key: 'excerpt', label: 'Özet', max: 5, pts: post.excerpt ? 5 : 0 },
    { key: 'index', label: 'İndeks', max: 5, pts: post.noindex ? 0 : 5 },
  ];
  return total(items);
}
