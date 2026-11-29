import Link from 'next/link';
import { notFound } from 'next/navigation';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import SeoEditor from '@/components/admin/SeoEditor';
import { getStaff } from '@/lib/admin';
import { seoPages } from '@/lib/seo';
import { SITE_URL } from '@/lib/i18n';
import { savePageSeo } from '../actions';

export const dynamic = 'force-dynamic';

export default async function SeoPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!(profile?.is_active && ['admin', 'developer', 'editor'].includes(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="seo">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const page = seoPages().find((p) => p.path === sp.p);
  if (!page) notFound();
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'seo').maybeSingle();
  const o = data?.value?.pages?.[page.path] || {};

  return (
    <Shell profile={profile} active="seo">
      <Link href="/admin/seo" className="back">← SEO sayfaları</Link>
      <div className="page-head">
        <div>
          <span className="eyebrow">SEO · {page.group}</span>
          <h1 className="h1" style={{ wordBreak: 'break-all' }}>{page.path}</h1>
        </div>
        <a className="btn btn--ghost" href={page.path} target="_blank" rel="noopener noreferrer">Sayfayı aç ↗</a>
      </div>
      {sp.ok ? <p className="note-ok" role="status">Kaydedildi.</p> : null}
      {sp.hata ? <p className="form-error" role="alert">Kaydedilemedi.</p> : null}
      <SeoEditor
        action={savePageSeo}
        path={page.path}
        url={`${SITE_URL}${page.path}`}
        defaults={{ title: page.title, description: page.description }}
        initial={{ title: o.title || '', description: o.description || '', noindex: !!o.noindex }}
      />
    </Shell>
  );
}
