import { aiReady } from '@/lib/ai';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import BlogEditor from '@/components/admin/BlogEditor';
import { getStaff } from '@/lib/admin';
import { savePost } from '../actions';
import { BLOG_ERR } from '../errors';

export const dynamic = 'force-dynamic';

// Draft title from a keyword: sentence case, proper nouns capitalised
function kwTitle(kw, locale) {
  if (typeof kw !== 'string' || !kw.trim()) return '';
  let t = kw.trim().slice(0, 160)
    .replace(/\bistanbul\b/gi, locale === 'tr' ? 'İstanbul' : 'Istanbul')
    .replace(/\bturkey\b/gi, 'Turkey')
    .replace(/\btürkiye\b/gi, 'Türkiye')
    .replace(/\bbmi\b/gi, 'BMI');
  return t.charAt(0).toLocaleUpperCase(locale) + t.slice(1);
}

export default async function NewPost({ searchParams }) {
  const sp = (await searchParams) || {};
  const { user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="blog">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const locale = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'].includes(sp.dil) ? sp.dil : 'tr';
  return (
    <Shell profile={profile} active="blog">
      <Link href="/admin/blog" className="back">← Makaleler</Link>
      <div className="page-head"><div><span className="eyebrow">Makaleler</span><h1 className="h1">Yeni makale</h1></div></div>
      {BLOG_ERR[sp.hata] ? <p className="form-error" role="alert">{BLOG_ERR[sp.hata]}</p> : null}
      <BlogEditor aiOn={aiReady()} claudeStart={sp.claude === '1'} action={savePost} post={{ locale, focus_keyword: typeof sp.kw === 'string' ? sp.kw.slice(0, 80) : '', title: kwTitle(sp.kw, locale), category: ['bariatric', 'metabolic', 'oncologic'].includes(sp.kat) ? sp.kat : '' }} toLocal="" />
    </Shell>
  );
}
