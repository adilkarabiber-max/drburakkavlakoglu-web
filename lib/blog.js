// Public blog data (anonymous REST reads; RLS only returns published posts whose date has come).
import { tx, withExtra } from '@/lib/tx';
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const COLS = 'id,locale,slug,title,excerpt,category,cover_url,cover_alt,meta_title,meta_description,noindex,published_at,updated_at';

async function rest(query) {
  try {
    const res = await fetch(`${URL_}/rest/v1/blog_posts?${query}`, { headers: { apikey: KEY }, next: { revalidate: 300, tags: ['blog'] } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export const BLOG_TEXT = {
  de: { nav: 'Blog', h: 'Blog', lead: 'Beiträge zu Adipositas-, metabolischer und onkologischer Chirurgie.', read: 'Weiterlesen', min: 'Min. Lesezeit', back: 'Alle Beiträge', empty: 'Noch keine Beiträge.', updated: 'Aktualisiert', cta: 'Kostenlos anfragen', ctaP: 'Unser Team beantwortet Ihre Fragen persönlich.', formH: 'Fragen zu Ihrer Behandlung?', formP: 'Schreiben Sie uns – unser Team meldet sich persönlich und unverbindlich bei Ihnen.', points: ['Kostenlos und unverbindlich', 'Eine feste persönliche Ansprechperson', 'Ärztliche Einschätzung vor jeder Planung'], date: 'de-DE' },
  tr: { nav: 'Blog', h: 'Blog', lead: 'Obezite, metabolik ve onkolojik cerrahi hakkında yazılar.', read: 'Devamını oku', min: 'dk okuma', back: 'Tüm yazılar', empty: 'Henüz yazı yok.', updated: 'Güncellendi', cta: 'Ücretsiz bilgi alın', ctaP: 'Ekibimiz sorularınızı kişisel olarak yanıtlar.', formH: 'Tedaviniz hakkında sorunuz mu var?', formP: 'Bize yazın; ekibimiz size kişisel olarak ve hiçbir yükümlülük olmadan dönüş yapsın.', points: ['Ücretsiz ve bağlayıcı değil', 'Size özel bir hasta danışmanı', 'Her planlamadan önce doktor değerlendirmesi'], date: 'tr-TR' },
  en: { nav: 'Blog', h: 'Blog', lead: 'Articles on obesity, metabolic and cancer surgery.', read: 'Read more', min: 'min read', back: 'All articles', empty: 'No articles yet.', updated: 'Updated', cta: 'Free enquiry', ctaP: 'Our team answers your questions personally.', formH: 'Questions about your treatment?', formP: 'Write to us – our team will get back to you personally, with no obligation.', points: ['Free and without obligation', 'One personal patient coordinator', 'Medical assessment before any planning'], date: 'en-GB' },
  es: { nav: 'Blog', h: 'Blog', lead: 'Artículos sobre tratamiento, viaje y seguimiento en Antalya.', read: 'Leer más', min: 'min de lectura', back: 'Todos los artículos', empty: 'Aún no hay artículos.', updated: 'Actualizado', cta: 'Solicitud gratuita', ctaP: 'Nuestro equipo responde personalmente a sus preguntas.', formH: '¿Tiene preguntas sobre su tratamiento?', formP: 'Escríbanos – nuestro equipo le responderá personalmente y sin compromiso.', points: ['Gratis y sin compromiso', 'Un coordinador personal', 'Valoración médica antes de cualquier planificación'], date: 'es-ES' },
};

withExtra(BLOG_TEXT);
BLOG_TEXT.sq.date = 'sq-AL';
BLOG_TEXT.fr.date = 'fr-FR';
if (BLOG_TEXT.ru) BLOG_TEXT.ru.date = 'ru-RU';
if (BLOG_TEXT.ar) BLOG_TEXT.ar.date = 'ar';

export async function listPosts(locale, limit = 60) {
  return rest(`select=${COLS}&status=eq.published&locale=eq.${encodeURIComponent(locale)}&order=published_at.desc&limit=${limit}`);
}

export async function getPost(locale, slug) {
  if (!/^[a-z0-9-]{1,90}$/.test(slug || '')) return null;
  const rows = await rest(`select=${COLS},body&status=eq.published&locale=eq.${encodeURIComponent(locale)}&slug=eq.${slug}&limit=1`);
  return rows[0] || null;
}

// Locales that have at least one published post (for the nav link and sitemap)
export async function blogLocales() {
  const rows = await rest('select=locale&status=eq.published&limit=1000');
  return [...new Set(rows.map((r) => r.locale))];
}

export async function allPublished() {
  return rest('select=locale,slug,noindex,published_at,updated_at&status=eq.published&order=published_at.desc&limit=2000');
}

const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const MAP = {
  de: { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' },
  tr: { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' },
};
export function slugify(text, locale = 'de') {
  let s = String(text || '').toLocaleLowerCase(locale === 'tr' ? 'tr' : locale);
  const m = { ...MAP.tr, ...(MAP[locale] || {}) };
  s = s.replace(/[äöüßçğışâîû]/g, (c) => m[c] || c).replace(/[а-яё]/g, (c) => CYR[c] ?? c);
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/g, '');
}

export function wordCount(body) {
  return (String(body || '').replace(/[#>*_\[\]()`-]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
}
export function readingMinutes(body) {
  return Math.max(1, Math.round(wordCount(body) / 200));
}
