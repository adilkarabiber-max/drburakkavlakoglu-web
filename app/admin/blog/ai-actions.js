'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { callClaude, parseJson, aiReady } from '@/lib/ai';
import { slugify } from '@/lib/blog';

const LANG = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', sq: 'Arnavutça', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' };

async function editor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !['admin', 'developer', 'editor'].includes(p.role)) redirect('/admin');
  return { supabase, user };
}

const RULES = `Sen Prof. Dr. Burak Kavlakoğlu'nun (obezite, metabolik ve onkolojik cerrahi; İstanbul) web sitesi için hasta odaklı sağlık makaleleri hazırlayan bir editörsün.
Kesin kurallar:
- İstatistik, yüzde, çalışma, hasta hikâyesi, yorum, alıntı veya kaynak UYDURMA. Emin olmadığın sayısal bilgi yazma; gerekirse "[doktor onayı: ...]" notu bırak.
- Fiyat yazma. Garanti verme, "en iyi", "kesin sonuç" gibi iddialar kullanma.
- Tanı/tedavi kararının muayeneyle verileceğini belirt. Dili sade, dürüst ve dengeli tut.
- Biçim: Markdown. Ara başlıklar "## " ve "### ", listeler "- ". H1 kullanma.
- Başlıkları ilgili dilin büyük/küçük harf kurallarına göre yaz (Türkçede yalnızca ilk kelime ve özel adlar büyük).`;

const ctx = (p) => `Dil: ${LANG[p.locale] || 'Türkçe'}\nBaşlık: ${p.title || '-'}\nOdak anahtar kelime: ${p.focus_keyword || '-'}\nÖzet: ${p.excerpt || '-'}\n\nMevcut metin:\n${String(p.body || '').slice(0, 30000) || '(boş)'}`;

export async function aiAssist(task, post, extra = {}) {
  await editor();
  if (!aiReady()) return { error: 'Claude bağlantısı henüz aktif değil.' };
  const p = post || {};
  if (task === 'draft') {
    const r = await callClaude({ system: RULES, maxTokens: 6000, prompt: `${ctx(p)}\n\nKonu notu: ${extra.topic || p.title}\n\nBu konuda ${LANG[p.locale] || 'Türkçe'} dilinde, 1000–1400 kelimelik, SEO uyumlu bir makale taslağı yaz. İlk paragrafta odak anahtar kelimeyi kullan, en az 4 "## " ara başlık ve sonunda "## Sık sorulan sorular" bölümü olsun. Sadece makale gövdesini Markdown olarak döndür.` });
    return r.error ? r : { body: r.text.trim() };
  }
  if (task === 'seo') {
    const r = await callClaude({ system: RULES, maxTokens: 800, prompt: `${ctx(p)}\n\nBu makale için SEO alanlarını öner. Yalnızca JSON döndür: {"meta_title": "30-60 karakter, odak kelime başta", "meta_description": "120-158 karakter", "excerpt": "1-2 cümle özet", "slug": "kisa-latin-harfli-adres", "focus_keyword": "odak anahtar kelime"}` });
    if (r.error) return r;
    const j = parseJson(r.text);
    return j ? { fields: { ...j, slug: slugify(j.slug || '', p.locale) } } : { error: 'Yanıt okunamadı, tekrar deneyin.' };
  }
  if (task === 'improve') {
    const r = await callClaude({ system: RULES, maxTokens: 6000, prompt: `${ctx(p)}\n\nSEO puanındaki eksikler: ${(extra.missing || []).join('; ') || '-'}\n\nMetni bu eksikleri giderecek şekilde düzenle; içeriğin anlamını ve doğruluğunu koru, yeni tıbbi iddia ekleme. Site içi bağlantı gerekiyorsa /${p.locale}/ ile başlayan adresler kullan. Sadece düzenlenmiş gövdeyi Markdown olarak döndür.` });
    return r.error ? r : { body: r.text.trim() };
  }
  if (task === 'rewrite') {
    const how = { short: 'kısalt', simple: 'sadeleştir, hasta diline çevir', formal: 'daha resmî ve akıcı yaz' }[extra.mode] || 'iyileştir';
    const r = await callClaude({ system: RULES, maxTokens: 2000, prompt: `Dil: ${LANG[p.locale] || 'Türkçe'}\n\nAşağıdaki metni ${how}. Anlamı koru, yeni bilgi ekleme. Sadece yeni metni döndür.\n\n${String(extra.text || '').slice(0, 6000)}` });
    return r.error ? r : { text: r.text.trim() };
  }
  if (task === 'translate') {
    const { supabase, user } = await editor();
    const targets = (extra.targets || []).filter((l) => LANG[l] && l !== p.locale);
    const made = [];
    for (const l of targets) {
      const r = await callClaude({ system: RULES, maxTokens: 8000, prompt: `Aşağıdaki makaleyi ${LANG[l]} diline çevir. Kelimesi kelimesine değil, o dilde doğal okunacak şekilde; tıbbi terimleri doğru kullan; büyük/küçük harf kurallarına uy. Site içi bağlantılardaki "/${p.locale}/" kısmını "/${l}/" yap. Yalnızca JSON döndür: {"title":"","excerpt":"","meta_title":"","meta_description":"","focus_keyword":"","slug":"latin-harfli-kisa-adres","body":"markdown"}\n\nBaşlık: ${p.title}\nÖzet: ${p.excerpt || ''}\nSEO başlığı: ${p.meta_title || ''}\nMeta açıklama: ${p.meta_description || ''}\nOdak kelime: ${p.focus_keyword || ''}\n\n${String(p.body || '').slice(0, 30000)}` });
      const j = r.error ? null : parseJson(r.text);
      if (!j?.title || !j?.body) { made.push({ l, ok: false }); continue; }
      const row = {
        locale: l, status: 'draft', author_id: user.id, category: p.category || null,
        title: String(j.title).slice(0, 160), excerpt: j.excerpt ? String(j.excerpt).slice(0, 400) : null,
        meta_title: j.meta_title ? String(j.meta_title).slice(0, 120) : null, meta_description: j.meta_description ? String(j.meta_description).slice(0, 300) : null,
        focus_keyword: j.focus_keyword ? String(j.focus_keyword).slice(0, 80) : null, body: String(j.body).slice(0, 60000),
        slug: slugify(j.slug || j.title, l) || `makale-${Date.now().toString(36)}`, cover_url: p.cover_url || null, cover_alt: p.cover_alt || null,
      };
      const { error } = await supabase.from('blog_posts').insert(row);
      made.push({ l, ok: !error });
    }
    revalidatePath('/admin/blog');
    return { made };
  }
  return { error: 'Bilinmeyen işlem.' };
}
