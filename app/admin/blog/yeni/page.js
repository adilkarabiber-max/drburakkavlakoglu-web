import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import BlogEditor from '@/components/admin/BlogEditor';
import { getStaff } from '@/lib/admin';
import { savePost } from '../actions';
import { BLOG_ERR } from '../errors';

export const dynamic = 'force-dynamic';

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
  const locale = ['de', 'tr', 'en'].includes(sp.dil) ? sp.dil : 'de';
  return (
    <Shell profile={profile} active="blog">
      <Link href="/admin/blog" className="back">← Blog</Link>
      <div className="page-head"><div><span className="eyebrow">Blog</span><h1 className="h1">Yeni yazı</h1></div></div>
      {BLOG_ERR[sp.hata] ? <p className="form-error" role="alert">{BLOG_ERR[sp.hata]}</p> : null}
      <BlogEditor action={savePost} post={{ locale }} toLocal="" />
    </Shell>
  );
}
