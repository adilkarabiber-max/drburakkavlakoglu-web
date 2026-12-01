import { aiReady } from '@/lib/ai';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import FilterBar from '@/components/admin/FilterBar';
import { getStaff, formatDate, CAT_LABEL } from '@/lib/admin';
import { blogScore } from '@/lib/seo-score';

export const dynamic = 'force-dynamic';

const LANG = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', sq: 'Arnavutça', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' };
const STATE = { published: 'Yayında', draft: 'Taslak', planned: 'Zamanlanmış' };

export default async function BlogList({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="blog">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data } = await supabase
    .from('blog_posts')
    .select('id, locale, slug, title, excerpt, body, category, cover_url, cover_alt, meta_title, meta_description, focus_keyword, noindex, status, published_at, updated_at, translation_status, review_status, ai_tasks')
    .order('updated_at', { ascending: false })
    .limit(500);
  const now = Date.now();
  const all = (data || []).map((p) => {
    const state = p.status === 'published' ? (new Date(p.published_at).getTime() > now ? 'planned' : 'published') : 'draft';
    const claude = p.review_status === 'submitted' || (Array.isArray(p.ai_tasks) && p.ai_tasks.length > 0) || ['requested', 'in_progress'].includes(p.translation_status);
    const appr = ['doctor', 'ready'].includes(p.review_status);
    return { ...p, state, claude, appr, sc: blogScore(p) };
  });
  const dil = LANG[sp.dil] ? sp.dil : null;
  const durum = STATE[sp.durum] ? sp.durum : null;
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase().slice(0, 80) : '';
  const posts = all.filter((p) => (!dil || p.locale === dil) && (!durum || p.state === durum) && (!q || p.title.toLowerCase().includes(q) || (p.focus_keyword || '').toLowerCase().includes(q)));
  const pub = all.filter((p) => p.state === 'published');
  const avg = all.length ? Math.round(all.reduce((n, p) => n + p.sc.score, 0) / all.length) : 0;

  return (
    <Shell profile={profile} active="blog">
      <div className="page-head">
        <div>
          <span className="eyebrow">İçerik</span>
          <h1 className="h1">Makaleler</h1>
        </div>
        <div className="actions">
          {aiReady() ? (
            <Link href="/admin/blog/yeni?claude=1" className="btn btn--claude"><img src="/logos/int/claude.svg" alt="" width="18" height="18" />Claude ile makale ekle</Link>
          ) : (
            <span className="btn btn--claude is-off" aria-disabled="true" title="Claude bağlantısı henüz kurulmadı"><img src="/logos/int/claude.svg" alt="" width="18" height="18" />Claude ile makale ekle</span>
          )}
          <Link href="/admin/blog/yeni" className="btn btn--gold">+ Yeni makale</Link>
        </div>
      </div>
      {sp.silindi ? <p className="note-ok" role="status">Yazı silindi.</p> : null}
      {sp.hata === 'yetki' ? <p className="form-error" role="alert">Silme yetkisi yalnızca web geliştiricide.</p> : null}

      <div className="kpis kpis--5">
        <div className="card kpi"><span className="kpi-top">Toplam makale</span><strong>{all.length}</strong><small>{Object.keys(LANG).filter((l) => all.some((p) => p.locale === l)).map((l) => `${l.toUpperCase()} ${all.filter((p) => p.locale === l).length}`).join(' · ') || '—'}</small></div>
        <div className="card kpi"><span className="kpi-top">Yayında</span><strong>{pub.length}</strong><small>{all.filter((p) => p.state === 'planned').length} zamanlanmış</small></div>
        <div className="card kpi"><span className="kpi-top">Onay bekleyen</span><strong>{all.filter((p) => p.appr).length}</strong><small><a href="/admin/onay">Onay Bekleyenler →</a></small></div>
        <div className="card kpi"><span className="kpi-top">Claude işlemi bekleyen</span><strong>{all.filter((p) => p.claude).length}</strong><small>Her gün 08:47’de yapılır · {all.filter((p) => p.state === 'draft').length} taslak</small></div>
        <div className="card kpi"><span className="kpi-top">Ortalama SEO puanı</span><strong className={`score-num score-num--${avg >= 80 ? 'ok' : avg >= 50 ? 'warn' : 'bad'}`}>{all.length ? avg : '—'}</strong><small>100 üzerinden</small></div>
      </div>

      <FilterBar
        search={{ name: 'q', label: 'Ara', placeholder: 'Başlık veya kelime ara…', value: q }}
        fields={[
          { name: 'dil', label: 'Dil', value: dil, options: Object.entries(LANG) },
          { name: 'durum', label: 'Durum', value: durum, options: Object.entries(STATE) },
        ]}
        count={`${posts.length} makale`}
      />

      {posts.length ? (
        <section className="card card--flush">
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>Yazı</th><th>Dil</th><th>Durum</th><th>Tarih</th><th>SEO</th></tr></thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id}>
                    <td style={{ minWidth: 280 }}>
                      <Link className="strong-link" href={`/admin/blog/${p.id}`}>{p.title}</Link>
                      <small className="muted" style={{ display: 'block' }}>/{p.locale}/blog/{p.slug}{p.category ? ` · ${CAT_LABEL[p.category]}` : ''}</small>
                    </td>
                    <td>{LANG[p.locale]}</td>
                    <td><span className={`chip ${p.state === 'published' ? 'chip--ok' : p.state === 'planned' ? 'chip--gold' : ''}`}>{STATE[p.state]}</span>{p.claude ? <span className="chip chip--claude" style={{ marginLeft: 6 }}>Claude işlemi bekliyor</span> : null}{p.appr ? <span className="chip chip--gold" style={{ marginLeft: 6 }}>Onay bekliyor</span> : null}{p.review_status === 'changes' ? <span className="chip" style={{ marginLeft: 6 }}>Düzeltme istendi</span> : null}{p.review_status === 'rejected' ? <span className="chip chip--bad" style={{ marginLeft: 6 }}>Reddedildi</span> : null}</td>
                    <td className="muted" style={{ whiteSpace: 'nowrap' }}>{formatDate(p.state === 'draft' ? p.updated_at : p.published_at)}</td>
                    <td><span className={`score-pill score-pill--${p.sc.tone}`}>{p.sc.score}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <p className="empty">{all.length ? 'Bu filtrede makale yok.' : 'Henüz makale yok.'}</p>
      )}
    </Shell>
  );
}
