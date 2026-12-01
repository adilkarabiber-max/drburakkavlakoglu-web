'use server';

import { userCanDelete } from '@/lib/roles-server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/blog';

const LOCALES = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];
const CATS = ['bariatric', 'metabolic', 'oncologic'];
const IMG = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_IMG = 5 * 1024 * 1024;

async function editor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  if (!p?.is_active || !['admin', 'developer', 'editor'].includes(p.role)) redirect('/admin');
  return { supabase, user };
}

const txt = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
const nul = (v) => (v ? v : null);

function refresh(locale, ...slugs) {
  revalidateTag('blog');
  revalidatePath('/admin/blog');
  revalidatePath(`/${locale}/blog`);
  slugs.filter(Boolean).forEach((s) => revalidatePath(`/${locale}/blog/${s}`));
  revalidatePath('/sitemap.xml');
  revalidatePath('/', 'layout');
}

// Istanbul local "YYYY-MM-DDTHH:mm" → ISO
function toIso(v) {
  if (!v || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const d = new Date(`${v}:00+03:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export async function savePost(formData) {
  const { supabase, user } = await editor();
  const id = String(formData.get('id') || '');
  const back = (q) => redirect(id ? `/admin/blog/${id}?${q}` : `/admin/blog/yeni?${q}`);
  const intent = String(formData.get('intent') || 'save');

  const locale = LOCALES.includes(formData.get('locale')) ? formData.get('locale') : 'tr';
  const title = txt(formData.get('title'), 160);
  if (!title) back('hata=baslik');
  const slug = slugify(txt(formData.get('slug'), 120) || title, locale) || `makale-${Date.now().toString(36)}`;
  if (!slug) back('hata=adres');
  const body = String(formData.get('body') || '').replace(/\r\n?/g, '\n').slice(0, 60000);
  const category = CATS.includes(formData.get('category')) ? formData.get('category') : null;

  const row = {
    locale,
    slug,
    title,
    excerpt: nul(txt(formData.get('excerpt'), 400)),
    body,
    category,
    cover_alt: nul(txt(formData.get('cover_alt'), 200)),
    meta_title: nul(txt(formData.get('meta_title'), 120)),
    meta_description: nul(txt(formData.get('meta_description'), 300)),
    focus_keyword: nul(txt(formData.get('focus_keyword'), 80)),
    noindex: formData.get('noindex') === 'on',
    updated_at: new Date().toISOString(),
  };

  // Status / date
  let prev = null;
  if (id) {
    const { data } = await supabase.from('blog_posts').select('slug, status, published_at, cover_url, locale, translation_of, translation_status').eq('id', id).maybeSingle();
    if (!data) redirect('/admin/blog');
    prev = data;
  }
  const when = toIso(String(formData.get('published_at') || ''));
  if (intent === 'publish') {
    row.status = 'published';
    row.review_status = 'none';
    row.published_at = when || prev?.published_at || new Date().toISOString();
    // First publish of a Turkish original → queue the other site languages for the daily Claude run
    if (locale === 'tr' && !prev?.translation_of && prev?.status !== 'published' && (!prev?.translation_status || prev.translation_status === 'none')) {
      Object.assign(row, { translation_status: 'requested', translation_targets: ['de', 'sq', 'fr', 'ru', 'ar'], translation_requested_at: new Date().toISOString() });
    }
  } else if (intent === 'submit') {
    row.status = prev?.status || 'draft';
    row.review_status = 'submitted';
    row.submitted_at = new Date().toISOString();
  } else if (intent === 'unpublish') {
    row.status = 'draft';
  } else {
    row.status = prev?.status || 'draft';
    if (when) row.published_at = when;
  }

  // Cover image
  row.cover_url = prev?.cover_url || null;
  if (formData.get('remove_cover') === 'on') row.cover_url = null;
  const file = formData.get('cover');
  if (file && typeof file === 'object' && file.size > 0) {
    const ext = IMG[file.type];
    if (!ext) back('hata=gorsel');
    if (file.size > MAX_IMG) back('hata=boyut');
    const path = `${locale}/${slug}-${Date.now().toString(36)}.${ext}`;
    const { error: upErr } = await supabase.storage.from('blog').upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) back('hata=yukleme');
    row.cover_url = supabase.storage.from('blog').getPublicUrl(path).data.publicUrl;
  }

  let newId = id;
  if (id) {
    const { error } = await supabase.from('blog_posts').update(row).eq('id', id);
    if (error) back(error.code === '23505' ? 'hata=ayni' : 'hata=kayit');
  } else {
    const { data, error } = await supabase.from('blog_posts').insert({ ...row, author_id: user.id }).select('id').single();
    if (error) back(error.code === '23505' ? 'hata=ayni' : 'hata=kayit');
    newId = data.id;
  }
  refresh(locale, slug, prev?.slug !== slug ? prev?.slug : null);
  if (prev && prev.locale !== locale) refresh(prev.locale, prev.slug);
  redirect(`/admin/blog/${newId}?ok=${intent}`);
}

export async function deletePost(formData) {
  const { supabase } = await editor();
  if (!(await userCanDelete(supabase))) redirect('/admin/blog?hata=yetki');
  const id = String(formData.get('id') || '');
  const { data } = await supabase.from('blog_posts').select('locale, slug').eq('id', id).maybeSingle();
  if (data) {
    await supabase.from('blog_posts').delete().eq('id', id);
    refresh(data.locale, data.slug);
  }
  redirect('/admin/blog?silindi=1');
}

// Image inside the article body: returns the public URL for the editor to insert
export async function uploadBodyImage(formData) {
  const { supabase } = await editor();
  const file = formData.get('file');
  if (!file || typeof file !== 'object' || !file.size) return { error: 'Dosya seçilmedi.' };
  const ext = IMG[file.type];
  if (!ext) return { error: 'Yalnızca JPG, PNG veya WebP.' };
  if (file.size > MAX_IMG) return { error: 'Görsel en fazla 5 MB olabilir.' };
  const path = `icerik/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('blog').upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: 'Yükleme başarısız.' };
  return { url: supabase.storage.from('blog').getPublicUrl(path).data.publicUrl };
}

// Doctor writes Turkish → "Çeviriye gönder": the article is queued; SEO edit + translations are done by the team.
const TX_LANGS = ['en', 'de', 'sq', 'fr', 'ru', 'ar'];
export async function requestTranslation(formData) {
  const { supabase } = await editor();
  const id = String(formData.get('id') || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect('/admin/blog');
  const cancel = formData.get('cancel') === '1';
  const targets = formData.getAll('targets').map(String).filter((l) => TX_LANGS.includes(l));
  const note = txt(formData.get('note'), 1000);
  const upd = cancel
    ? { translation_status: 'none', translation_requested_at: null }
    : { translation_status: 'requested', translation_targets: targets.length ? targets : ['en'], translation_note: nul(note), translation_requested_at: new Date().toISOString() };
  await supabase.from('blog_posts').update(upd).eq('id', id);
  revalidatePath('/admin/blog');
  redirect(`/admin/blog/${id}?ok=${cancel ? 'ceviri-iptal' : 'ceviri'}`);
}

// Simple form for the doctor: title + topic + plain text → draft waiting for review (SEO fields + translation done later)
export async function submitArticle(formData) {
  const { supabase, user } = await editor();
  const title = txt(formData.get('title'), 160);
  const body = String(formData.get('body') || '').replace(/\r\n?/g, '\n').trim().slice(0, 60000);
  if (!title) redirect('/admin/blog/yaz?hata=baslik');
  if (body.length < 50) redirect('/admin/blog/yaz?hata=metin');
  const category = CATS.includes(formData.get('category')) ? formData.get('category') : null;
  const slug = slugify(title, 'tr') || `makale-${Date.now().toString(36)}`;
  const row = {
    locale: 'tr', title, body, category, status: 'draft', author_id: user.id,
    slug: `${slug}`.slice(0, 80),
    review_status: 'submitted', submitted_at: new Date().toISOString(),
    translation_note: nul(txt(formData.get('note'), 1000)),
  };
  let { error } = await supabase.from('blog_posts').insert(row);
  if (error && error.code === '23505') {
    row.slug = `${row.slug.slice(0, 72)}-${Date.now().toString(36).slice(-6)}`;
    ({ error } = await supabase.from('blog_posts').insert(row));
  }
  if (error) redirect('/admin/blog/yaz?hata=kayit');
  revalidatePath('/admin/blog');
  redirect('/admin/blog/yaz?ok=1');
}

const AI_TASKS = ['draft', 'seo', 'improve', 'rewrite', 'translate'];

// Without an API key the assistant works as a queue: tasks are picked up by the daily Claude run.
export async function queueAiTask(id, task, extra = {}) {
  const { supabase } = await editor();
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) return { error: 'Önce makaleyi kaydedin, sonra Claude’a görev verin.' };
  if (!AI_TASKS.includes(task)) return { error: 'Geçersiz görev.' };
  const { data: p } = await supabase.from('blog_posts').select('ai_tasks, review_status, status').eq('id', id).maybeSingle();
  if (!p) return { error: 'Makale bulunamadı.' };
  const item = { task, at: new Date().toISOString() };
  if (task === 'rewrite') { item.mode = ['short', 'simple', 'formal'].includes(extra.mode) ? extra.mode : 'simple'; item.text = String(extra.text || '').slice(0, 4000); }
  if (task === 'translate') item.targets = (extra.targets || []).filter((l) => LOCALES.includes(l));
  if (task === 'draft') item.topic = String(extra.topic || '').slice(0, 300);
  if (task === 'improve') item.missing = (extra.missing || []).map((x) => String(x).slice(0, 120)).slice(0, 20);
  const list = [...(Array.isArray(p.ai_tasks) ? p.ai_tasks : []).filter((x) => !(x.task === task && task !== 'rewrite')), item].slice(-20);
  const row = { ai_tasks: list };
  if (p.status !== 'published' && (!p.review_status || p.review_status === 'none' || p.review_status === 'changes')) row.review_status = 'submitted';
  const { error } = await supabase.from('blog_posts').update(row).eq('id', id);
  if (error) return { error: 'Görev kaydedilemedi.' };
  revalidatePath('/admin/blog');
  return { ok: true, tasks: list };
}

export async function clearAiTasks(id) {
  const { supabase } = await editor();
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) return { error: 'Geçersiz makale.' };
  await supabase.from('blog_posts').update({ ai_tasks: [] }).eq('id', id);
  revalidatePath('/admin/blog');
  return { ok: true, tasks: [] };
}
