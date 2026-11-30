import { aiReady } from '@/lib/ai';
import { canDelete } from '@/lib/roles';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import BlogEditor from '@/components/admin/BlogEditor';
import { getStaff, formatDate, toLocalInput } from '@/lib/admin';
import { savePost, deletePost } from '../actions';
import { BLOG_ERR, BLOG_OK } from '../errors';

export const dynamic = 'force-dynamic';

export default async function EditPost({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="blog">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: post } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle();
  if (!post) notFound();

  return (
    <Shell profile={profile} active="blog">
      <Link href="/admin/blog" className="back">← Makaleler</Link>
      <div className="page-head">
        <div>
          <span className="eyebrow">Makaleler</span>
          <h1 className="h1">{post.title}</h1>
          <p className="muted" style={{ margin: 0 }}>Son düzenleme: {formatDate(post.updated_at)}</p>
        </div>
      </div>
      {BLOG_OK[sp.ok] ? <p className="note-ok" role="status">{BLOG_OK[sp.ok]}</p> : null}
      {BLOG_ERR[sp.hata] ? <p className="form-error" role="alert">{BLOG_ERR[sp.hata]}</p> : null}
      <BlogEditor aiOn={aiReady()} key={post.updated_at} action={savePost} post={post} toLocal={post.published_at ? toLocalInput(post.published_at) : ''} />
      {canDelete(profile.role) ? <details className="danger-row">
        <summary>Yazıyı sil</summary>
        <form action={deletePost}>
          <input type="hidden" name="id" value={post.id} />
          <span className="muted">Yazı kalıcı olarak silinir, geri alınamaz.</span>
          <button className="btn btn--danger" type="submit">Evet, sil</button>
        </form>
      </details> : null}
    </Shell>
  );
}
