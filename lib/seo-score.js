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
  const body = String(post.body || '');
  const blocks = parseBlocks(body);
  const paras = blocks.filter((b) => b.t === 'p');
  const firstP = paras[0]?.text || '';
  const heads = blocks.filter((b) => b.t === 'h2' || b.t === 'h3');
  const imgs = blocks.filter((b) => b.t === 'img');
  const words = wordCount(body);
  const kwWords = kw.split(' ').filter((w) => w.length > 2);
  const has = (s) => {
    if (!kw) return false;
    const t = norm(s);
    return t.includes(kw) || (kwWords.length > 1 && kwWords.every((w) => t.includes(w)));
  };
  const slugHas = !!kw && slugify(kw, post.locale).split('-').filter((t) => t.length > 2).every((t) => String(post.slug || '').includes(t));
  // keyword density (exact phrase)
  const hits = kw ? norm(body).split(kw).length - 1 : 0;
  const density = words ? (hits * Math.max(1, kw.split(' ').length) * 100) / words : 0;
  const densOk = density >= 0.5 && density <= 2.5;
  const longP = paras.filter((p) => wordCount(p.text) > 150).length;
  const sentences = paras.flatMap((p) => p.text.split(/[.!?]+\s/)).filter((x) => x.trim());
  const avgSent = sentences.length ? words / sentences.length : 0;
  const internal = /\]\(\/(?!\/)/.test(body);
  const external = /\]\(https?:\/\/(?!(www\.)?drburakkavlakoglu)/.test(body);
  const imgAlt = imgs.length && imgs.every((x) => x.alt.trim().length > 3);
  const tTone = titleCheck(title).tone;
  const dTone = descCheck(desc).tone;
  const items = [
    { key: 'kw', label: 'Odak anahtar kelime', max: 5, pts: kw ? 5 : 0, hint: 'Sağdaki “Odak anahtar kelime” alanına makalenin hedeflediği aramayı yazın (ör. “tüp mide ameliyatı”).' },
    { key: 'title', label: 'SEO başlığı uzunluğu', max: 8, pts: 8 * toneScore(tTone), hint: 'SEO başlığı 30–60 karakter olmalı.' },
    { key: 'kwTitle', label: 'Başlıkta odak kelime', max: 10, pts: has(title) || has(post.title) ? 10 : 0, hint: 'Odak kelimeyi başlığa, tercihen başa yakın ekleyin.' },
    { key: 'desc', label: 'Meta açıklama uzunluğu', max: 8, pts: 8 * toneScore(dTone), hint: 'Meta açıklama 120–158 karakter olmalı; okuru tıklamaya davet etsin.' },
    { key: 'kwDesc', label: 'Açıklamada odak kelime', max: 5, pts: has(desc) ? 5 : 0, hint: 'Odak kelimeyi meta açıklamada bir kez geçirin.' },
    { key: 'kwSlug', label: 'Adreste odak kelime', max: 4, pts: slugHas ? 4 : 0, hint: 'Adres (URL) odak kelimeyi içermeli, kısa olmalı.' },
    { key: 'kwFirst', label: 'Girişte odak kelime', max: 8, pts: has(firstP) ? 8 : 0, hint: 'İlk paragrafta odak kelimeyi kullanın.' },
    { key: 'kwHead', label: 'Ara başlıkta odak kelime', max: 5, pts: heads.some((h) => has(h.text)) ? 5 : 0, hint: 'En az bir H2/H3 ara başlıkta odak kelime ya da yakın bir ifadesi geçsin.' },
    { key: 'dens', label: kw ? `Kelime yoğunluğu (%${density.toFixed(1)})` : 'Kelime yoğunluğu', max: 5, pts: densOk ? 5 : hits ? 2 : 0, hint: density > 2.5 ? 'Odak kelime çok sık geçiyor; doğal yazın, eş anlamlılar kullanın.' : 'Odak kelimeyi metinde birkaç kez doğal biçimde geçirin (%0,5–2,5).' },
    { key: 'len', label: `Uzunluk (${words} kelime)`, max: 12, pts: words >= 1000 ? 12 : words >= 600 ? 8 : words >= 300 ? 4 : 0, hint: 'Sağlık konularında 1000+ kelimelik kapsamlı makaleler daha iyi sıralanır.' },
    { key: 'heads', label: `Ara başlıklar (${heads.length})`, max: 5, pts: heads.length >= 3 ? 5 : heads.length ? 2 : 0, hint: 'Metni en az 3 H2 ara başlıkla bölümlere ayırın.' },
    { key: 'paras', label: 'Paragraf uzunluğu', max: 4, pts: paras.length && !longP ? 4 : longP ? 1 : 0, hint: `${longP || ''} paragraf 150 kelimeden uzun; bölün.`.trim() },
    { key: 'sent', label: 'Cümle uzunluğu', max: 3, pts: avgSent && avgSent <= 22 ? 3 : avgSent ? 1 : 0, hint: 'Cümleler ortalama 20 kelimeyi geçmesin; kısa ve net yazın.' },
    { key: 'link', label: 'Site içi bağlantı', max: 5, pts: internal ? 5 : 0, hint: 'İlgili tedavi sayfasına bağlantı verin (ör. [tüp mide](/tr/obezite-cerrahisi/tup-mide)).' },
    { key: 'ext', label: 'Kaynak bağlantısı', max: 3, pts: external ? 3 : 0, hint: 'Güvenilir bir kaynağa (PubMed, WHO, dernek sitesi) bağlantı verin.' },
    { key: 'cover', label: 'Kapak görseli', max: 4, pts: post.cover_url ? (post.cover_alt ? 4 : 2) : 0, hint: post.cover_url ? 'Kapak görseline açıklama (alt) yazın.' : 'Kapak görseli ekleyin ve açıklamasını yazın.' },
    { key: 'imgs', label: 'Metin içi görsel', max: 3, pts: imgAlt ? 3 : imgs.length ? 1 : 0, hint: imgs.length ? 'Tüm görsellere açıklama (alt) yazın.' : 'Metne en az bir görsel ekleyin (toolbar’daki 🖼 düğmesi).' },
    { key: 'excerpt', label: 'Özet', max: 3, pts: post.excerpt ? 3 : 0, hint: 'Liste ve paylaşımlarda görünen kısa bir özet yazın.' },
    { key: 'index', label: 'Google erişimi', max: 3, pts: post.noindex ? 0 : 3, hint: '“Google’da gösterme” işaretini kaldırın.' },
  ];
  return total(items);
}
