import { canDelete } from '@/lib/roles';
import { isAdmin } from '@/lib/roles';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import FilterBar from '@/components/admin/FilterBar';
import { getStaff, formatDate } from '@/lib/admin';
import { seoPages } from '@/lib/seo';
import { titleCheck, descCheck } from '@/lib/seo-check';
import { localeConfig } from '@/lib/site-config';
import { SITE_URL } from '@/lib/i18n';
import { saveGlobalSeo, addRedirect, toggleRedirect, deleteRedirect, saveKeywordGroup, deleteKeywordGroup, seedKeywordGroups } from './actions';
import { KW_LOCATIONS, KW_LANG, KW_PURPOSE, kwPurpose, splitByPurpose, coverage, blogCoverage, seedGroups } from '@/lib/seo-keywords';
import { kwMetric, KW_SOURCE, COMP_LABEL } from '@/lib/kw-volumes';
import { pageScore, scoreTone, siteFactors } from '@/lib/seo-score';
import { CAT_LABEL } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const LANG = { de: 'Almanca', tr: 'Türkçe', en: 'İngilizce' };
const GROUPS = ['Ana sayfa', 'Sayfalar', 'Tedavi kategorileri', 'İşlem sayfaları'];
const ERR = { kaynak: 'Eski adres geçersiz. /de, /tr, /en, /admin ile başlayan adresler yönlendirilemez.', hedef: 'Yeni adres geçersiz veya eski adresle aynı.', kayit: 'Kaydedilemedi. Bu eski adres zaten ekli olabilir.' };

export default async function Seo({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!(profile?.is_active && ['admin', 'developer', 'editor'].includes(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="seo">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const tab = ['yonlendirme', 'genel', 'kelimeler', 'reklam'].includes(sp.sekme) ? sp.sekme : 'sayfalar';
  const isAds = tab === 'reklam';
  const kwTab = tab === 'kelimeler' || isAds;
  const { data: rows } = await supabase.from('site_settings').select('key, value').in('key', ['seo', 'locales', 'tracking', 'seo_keywords', 'maintenance']);
  const cfg = {};
  (rows || []).forEach((r) => (cfg[r.key] = r.value || {}));
  const seo = cfg.seo || {};
  const { enabled } = localeConfig(cfg);

  const dil = LANG[sp.dil] ? sp.dil : null;
  const grup = GROUPS.includes(sp.grup) ? sp.grup : null;
  const durum = ['ozel', 'sorun', 'dusuk'].includes(sp.durum) ? sp.durum : null;
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase().slice(0, 80) : '';

  const all = seoPages().map((p) => {
    const o = seo.pages?.[p.path] || {};
    const title = o.title || p.title;
    const description = o.description || p.description;
    const tc = titleCheck(title);
    const dc = descCheck(description);
    return { ...p, o, title, description, tc, dc, custom: !!(o.title || o.description || o.noindex), problem: tc.tone !== 'ok' || dc.tone !== 'ok', off: !enabled.includes(p.locale) };
  });

  // Keyword groups
  const byPath = Object.fromEntries(all.map((p) => [p.path, p]));
  const kwSaved = Array.isArray(cfg.seo_keywords?.groups);
  const kwAll = kwSaved ? splitByPurpose(cfg.seo_keywords.groups) : seedGroups();
  const inTab = (g) => { const p = kwPurpose(g); return p === 'both' || p === (isAds ? 'ads' : 'seo'); };
  const kwLoc = KW_LOCATIONS[sp.konum] ? sp.konum : null;
  const kwCat = CAT_LABEL[sp.kat] ? sp.kat : null;
  let posts = [];
  if (tab === 'kelimeler') {
    const { data } = await supabase.from('blog_posts').select('id, locale, slug, title, meta_title, focus_keyword').eq('status', 'published');
    posts = data || [];
  }
  const kwCov = (k, g) => {
    const c = coverage(k, byPath[g.target]);
    const b = blogCoverage(k, posts.filter((x) => x.locale === g.locale));
    const blog = b.full[0] || b.part[0] || null;
    if (c.tone === 'ok') return { ...c, blog };
    if (b.full.length) return { tone: 'ok', text: b.full.length > 1 ? `Blogda (${b.full.length})` : 'Blogda', blog };
    if (b.part.length) return { tone: 'warn', text: 'Blogda kısmen', blog };
    return { ...c, text: c.text === 'Hedef sayfa yok' ? c.text : c.tone === 'warn' ? 'Kısmen · blog yok' : 'Blog yok', blog: null };
  };
  const kwGroups = kwAll
    .filter((g) => inTab(g) && (!dil || g.locale === dil) && (!kwLoc || g.location === kwLoc) && (!kwCat || g.category === kwCat) && (!q || g.name.toLowerCase().includes(q) || g.keywords.some((k) => k.toLowerCase().includes(q))))
    .map((g) => {
      const rows = g.keywords
        .map((k) => ({ k, c: kwCov(k, g), m: kwMetric(g.locale === 'tr' ? 'tr_de' : g.locale, k), alt: g.locale === 'tr' ? kwMetric('tr', k) : null }))
        .sort((a, b) => (b.m?.volume || 0) - (a.m?.volume || 0));
      return { ...g, rows, volume: rows.reduce((n, r) => n + (r.m?.volume || 0), 0) };
    })
    .sort((a, b) => b.volume - a.volume);
  const kwStats = { groups: kwGroups.length, total: 0, ok: 0, part: 0, miss: 0, volume: 0, gap: 0, high: 0, low: 0 };
  kwGroups.forEach((g) => g.rows.forEach((r) => {
    kwStats.total += 1;
    kwStats[r.c.tone === 'ok' ? 'ok' : r.c.tone === 'warn' ? 'part' : 'miss'] += 1;
    kwStats.volume += r.m?.volume || 0;
    if (r.c.tone !== 'ok' && (r.m?.volume || 0) >= 100) kwStats.gap += 1;
    if (r.m?.competition === 'high') kwStats.high += 1;
    if (r.m?.competition === 'low' && (r.m?.volume || 0) >= 50) kwStats.low += 1;
  }));
  const fmt = (n) => n.toLocaleString('tr-TR');

  // SEO score per page (title, description, indexing, technical, target keywords weighted by volume)
  const kwByPath = {};
  kwAll.forEach((g) => g.keywords.forEach((k) => {
    (kwByPath[g.target] = kwByPath[g.target] || []).push({ c: coverage(k, byPath[g.target]), m: kwMetric(g.locale === 'tr' ? 'tr_de' : g.locale, k) });
  }));
  const site = siteFactors({ maintenance: !!cfg.maintenance?.enabled, hidden: !!seo.noindex_all, siteUrl: SITE_URL });
  const seen = (key) => {
    const m = {};
    all.forEach((p) => { const k = `${p.locale}|${String(p[key]).trim().toLowerCase()}`; m[k] = (m[k] || 0) + 1; });
    return (p) => m[`${p.locale}|${String(p[key]).trim().toLowerCase()}`] > 1;
  };
  const dupT = seen('title');
  const dupD = seen('description');
  all.forEach((p) => {
    p.dupTitle = dupT(p);
    p.dupDesc = dupD(p);
    p.sc = pageScore(p, kwByPath[p.path] || [], site);
  });
  const live = all.filter((p) => !p.off);
  const siteScore = live.length ? Math.round(live.reduce((n, p) => n + p.sc.score, 0) / live.length) : 0;
  const pages = all
    .filter((p) => (!dil || p.locale === dil) && (!grup || p.group === grup) && (!durum || (durum === 'ozel' ? p.custom : durum === 'dusuk' ? p.sc.score < 80 : p.problem)) && (!q || p.path.includes(q) || p.title.toLowerCase().includes(q)))
    .sort((a, b) => (sp.sira === 'puan' ? a.sc.score - b.sc.score : 0));
  const stats = { total: live.length, custom: all.filter((p) => p.custom).length, problems: all.filter((p) => p.problem && !p.off).length, noindex: all.filter((p) => p.o.noindex).length, low: live.filter((p) => p.sc.score < 80).length, noKw: live.filter((p) => !(kwByPath[p.path] || []).length).length };
  const targetOptions = (l) => all.filter((p) => !l || p.locale === l);

  let redirects = [];
  if (tab === 'yonlendirme') {
    const { data } = await supabase.from('redirects').select('id, source_path, target_path, status_code, is_active, hits, notes, created_at').order('created_at', { ascending: false }).limit(500);
    redirects = data || [];
  }

  return (
    <Shell profile={profile} active="seo">
      <div className="page-head">
        <div>
          <span className="eyebrow">SEO</span>
          <h1 className="h1">Arama motoru ayarları</h1>
                  </div>
        <nav className="seg" aria-label="SEO bölümleri">
          <Link href="/admin/seo" className={tab === 'sayfalar' ? 'on' : ''}>Sayfalar</Link>
          <Link href="/admin/seo?sekme=kelimeler" className={tab === 'kelimeler' ? 'on' : ''}>SEO kelimeleri</Link>
          <Link href="/admin/seo?sekme=reklam" className={isAds ? 'on' : ''}>Reklam kelimeleri</Link>
          <Link href="/admin/seo?sekme=yonlendirme" className={tab === 'yonlendirme' ? 'on' : ''}>Yönlendirmeler</Link>
          <Link href="/admin/seo?sekme=genel" className={tab === 'genel' ? 'on' : ''}>Genel</Link>
        </nav>
      </div>

      {sp.ok ? <p className="note-ok" role="status">Kaydedildi.</p> : null}
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : sp.hata ? <p className="form-error" role="alert">Kaydedilemedi.</p> : null}
      {seo.noindex_all ? <p className="form-error" role="alert">Site şu anda arama motorlarından gizli (Genel sekmesi). Yayına çıkmadan önce kapatın.</p> : null}

      {tab === 'sayfalar' ? (
        <>
          <div className="kpis">
            <div className="card kpi"><span className="kpi-top">Site SEO puanı</span><strong className={`score-num score-num--${scoreTone(siteScore)}`}>{siteScore}</strong><small>100 üzerinden · {stats.total} sayfa ortalaması</small></div>
            <div className="card kpi"><span className="kpi-top">80 altı</span><strong>{stats.low}</strong><small>Puanı 80’in altındaki sayfa</small></div>
            <div className="card kpi"><span className="kpi-top">Hedef kelimesi olmayan</span><strong>{stats.noKw}</strong><small>Hiçbir gruba bağlı olmayan sayfa</small></div>
            <div className="card kpi"><span className="kpi-top">Gizli (noindex)</span><strong>{stats.noindex}</strong><small>Google’da gösterilmeyen</small></div>
          </div>
          <section className="card site-factors">
            {site.map((f) => (
              <div key={f.key} className={`sf sf--${f.ok ? 'ok' : 'bad'}`}>
                <span className="sf-dot" aria-hidden="true" />
                <span className="sf-label">{f.label}</span>
                <strong>{f.value}</strong>
              </div>
            ))}
          </section>

          <FilterBar
            search={{ name: 'q', label: 'Ara', placeholder: 'Adres veya başlık ara…', value: q }}
            fields={[
              { name: 'dil', label: 'Dil', value: dil, options: Object.entries(LANG) },
              { name: 'grup', label: 'Sayfa türü', value: grup, options: GROUPS.map((g) => [g, g]) },
              { name: 'durum', label: 'Durum', value: durum, options: [['dusuk', 'Puanı 80 altı'], ['sorun', 'Uzunluk uyarısı olan'], ['ozel', 'Özelleştirilenler']] },
              { name: 'sira', label: 'Sıralama', value: sp.sira === 'puan' ? 'puan' : null, options: [['puan', 'Puana göre (düşükten)']] },
            ]}
            count={`${pages.length} sayfa`}
          />

          <section className="card card--flush">
            <div className="table-scroll">
              <table className="tbl">
                <thead><tr><th>Puan</th><th>Sayfa</th><th>Başlık</th><th>Açıklama</th><th><span className="sr-only">Düzenle</span></th></tr></thead>
                <tbody>
                  {pages.map((p) => (
                    <tr key={p.path} style={p.off ? { opacity: 0.55 } : undefined}>
                      <td><span className={`score-pill score-pill--${p.sc.tone}`} title={p.sc.items.map((i) => `${i.label}: ${Math.round(i.pts)}/${i.max}`).join(' · ')}>{p.sc.score}</span></td>
                      <td style={{ maxWidth: 260 }}>
                        <a className="strong-link" href={p.path} target="_blank" rel="noopener noreferrer" style={{ wordBreak: 'break-all' }}>{p.path}</a>
                        <small className="muted" style={{ display: 'block' }}>
                          {p.group}{p.custom ? ' · ' : ''}{p.custom ? <span className="chip chip--gold" style={{ padding: '1px 7px', fontSize: 11 }}>Özel</span> : null}
                          {p.o.noindex ? <span className="chip" style={{ padding: '1px 7px', fontSize: 11, marginLeft: 4 }}>noindex</span> : null}
                          {p.off ? ' · dil kapalı' : ''}
                        </small>
                      </td>
                      <td style={{ minWidth: 240 }}>{p.title}<br /><span className={`len len--${p.tc.tone}`}>{p.tc.n} karakter · {p.tc.text}</span></td>
                      <td style={{ minWidth: 280 }}><span className="clamp2">{p.description}</span><span className={`len len--${p.dc.tone}`}>{p.dc.n} karakter · {p.dc.text}</span></td>
                      <td><Link className="btn btn--ghost btn--sm" href={`/admin/seo/sayfa?p=${encodeURIComponent(p.path)}`}>Düzenle</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!pages.length ? <p className="empty">Bu filtrede sayfa yok.</p> : null}
          </section>
        </>
      ) : null}


      {kwTab ? (
        <>
          {sp.eklendi ? <p className="note-ok" role="status">{sp.eklendi} önerilen grup eklendi.</p> : null}
          {isAds ? (
            <div className="kpis">
              <div className="card kpi"><span className="kpi-top">Grup</span><strong>{kwStats.groups}</strong><small>{kwStats.total} reklam kelimesi</small></div>
              <div className="card kpi"><span className="kpi-top">Aylık arama</span><strong>{fmt(kwStats.volume)}</strong><small>Filtredeki kelimelerin toplamı</small></div>
              <div className="card kpi"><span className="kpi-top">Yüksek rekabet</span><strong>{kwStats.high}</strong><small>Tıklama maliyeti yüksek olabilir</small></div>
              <div className="card kpi"><span className="kpi-top">Düşük rekabet</span><strong>{kwStats.low}</strong><small>Aylık 50+ arama, rekabet düşük</small></div>
            </div>
          ) : (
            <div className="kpis">
              <div className="card kpi"><span className="kpi-top">Grup</span><strong>{kwStats.groups}</strong><small>{kwStats.total} anahtar kelime</small></div>
              <div className="card kpi"><span className="kpi-top">Aylık arama</span><strong>{fmt(kwStats.volume)}</strong><small>Filtredeki kelimelerin toplamı</small></div>
              <div className="card kpi"><span className="kpi-top">Hedef sayfada geçiyor</span><strong>{kwStats.ok}</strong><small>{kwStats.part} kısmen · {kwStats.miss} geçmiyor</small></div>
              <div className="card kpi"><span className="kpi-top">Öncelikli fırsat</span><strong>{kwStats.gap}</strong><small>Aylık 100+ arama, sayfada tam geçmiyor</small></div>
            </div>
          )}
          <FilterBar
            keep={{ sekme: isAds ? 'reklam' : 'kelimeler' }}
            search={{ name: 'q', label: 'Ara', placeholder: 'Grup veya kelime ara…', value: q }}
            fields={[
              { name: 'dil', label: 'Dil', value: dil, options: Object.entries(KW_LANG) },
              { name: 'konum', label: 'Konum', value: kwLoc, options: Object.entries(KW_LOCATIONS) },
              { name: 'kat', label: 'Tedavi', value: kwCat, options: Object.entries(CAT_LABEL) },
            ]}
            count={`${kwGroups.length} grup`}
          />
          <div className="actions">
            {kwSaved ? <form action={seedKeywordGroups}><input type="hidden" name="back" value={isAds ? 'reklam' : 'kelimeler'} /><button className="btn btn--ghost" type="submit">Eksik önerilen grupları ekle</button></form> : null}
            <a className="btn btn--ghost" href="#yeni-grup">Yeni grup oluştur</a>
          </div>
          <p className="hint">{isAds ? 'Satın alma niyetli aramalar (Türkiye / İstanbul / yurt dışı) ve marka: Google Ads kampanyaları için. ' : 'Bilgi aramaları, genel terimler ve marka: blog ve sayfa içerikleri için. '}Bir grubu diğer listeye taşımak için “Düzenle → Kullanım”. Kaynak: Google Ads Anahtar Kelime Planlayıcı · {KW_SOURCE.range}</p>

          {kwGroups.length ? (
            ['de', 'en', 'tr'].map((lang) => {
              const list = kwGroups.filter((g) => g.locale === lang);
              if (!list.length) return null;
              const vol = list.reduce((n, g) => n + g.volume, 0);
              const kws = list.reduce((n, g) => n + g.rows.length, 0);
              const altVol = list.reduce((n, g) => n + g.rows.reduce((m, r) => m + (r.alt?.volume || 0), 0), 0);
              return (
                <section key={lang} className="kw-lang" id={`dil-${lang}`}>
                  <div className="kw-lang-head">
                    <h2 className="h2">{KW_LANG[lang]}</h2>
                    <span className="hint" style={{ margin: 0 }}>{KW_SOURCE.markets[lang]} · {list.length} grup · {kws} kelime · {fmt(vol)} aylık arama{lang === 'tr' ? ` · Türkiye'den ${fmt(altVol)}` : ''}</span>
                  </div>
            <div className="kw-grid">
              {list.map((g) => (
                <section key={g.id} id={g.id} className="card kw-card">
                  <div className="card-head">
                    <div>
                      <h2 className="h2">{g.name}</h2>
                      <p className="hint" style={{ margin: '2px 0 0' }}>{g.volume ? `${fmt(g.volume)} aylık arama` : 'Ölçülebilir hacim yok'}</p>
                      <div className="kcard-tags" style={{ marginTop: 6 }}>
                        <span className="chip chip--gold">{KW_LOCATIONS[g.location]?.split(' (')[0]}</span>
                        <span className="chip">{KW_LANG[g.locale]}</span>
                        {g.category ? <span className="chip">{CAT_LABEL[g.category]}</span> : null}
                        {kwPurpose(g) === 'both' ? <span className="chip">SEO + Reklam</span> : null}
                      </div>
                    </div>
                  </div>
                  <p className="hint">Hedef: <Link href={`/admin/seo/sayfa?p=${encodeURIComponent(g.target)}`}>{g.target}</Link></p>
                  <ul className="kw-list">
                    {g.rows.map((r) => (
                      <li key={r.k}>
                        <span className="kw-k">{r.k}</span>
                        <span className="kw-vol" title={r.m?.competition ? `Reklam rekabeti: ${COMP_LABEL[r.m.competition]}` : 'Planlayıcı verisi yok'}>
                          {r.m ? (r.m.volume ? fmt(r.m.volume) : '—') : '?'}
                          {r.m?.competition ? <i className={`kw-comp kw-comp--${r.m.competition}`} /> : null}
                        </span>
                        {r.alt ? <span className="kw-alt" title="Türkiye'den yapılan aramalar">TR {r.alt.volume ? fmt(r.alt.volume) : '—'}</span> : null}
                        {isAds ? (
                          <span className={`len len--${r.m?.competition === 'high' ? 'bad' : r.m?.competition === 'mid' ? 'warn' : r.m?.competition === 'low' ? 'ok' : 'muted'}`} style={{ margin: 0 }}>{r.m?.competition ? `Rekabet: ${COMP_LABEL[r.m.competition]}` : 'Rekabet: —'}</span>
                        ) : (
                          <span className={`len len--${r.c.tone}`} style={{ margin: 0 }} title={r.c.blog ? r.c.blog.title : 'Ne hedef sayfanın başlık/açıklamasında ne de bir blog yazısında geçiyor'}>{r.c.text}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {g.note ? <p className="hint">{g.note}</p> : null}
                  <details className="kw-edit">
                    <summary>Düzenle</summary>
                    <KwForm g={g} pages={targetOptions(g.locale)} action={saveKeywordGroup} />
                    {canDelete(profile.role) ? (
                      <form action={deleteKeywordGroup}>
                        <input type="hidden" name="id" value={g.id} />
                        <input type="hidden" name="back" value={isAds ? 'reklam' : 'kelimeler'} />
                        <button className="linkbtn" type="submit">Grubu sil</button>
                      </form>
                    ) : null}
                  </details>
                </section>
              ))}
            </div>
                </section>
              );
            })
          ) : (
            <p className="empty">{kwAll.length ? 'Bu filtrede grup yok.' : 'Henüz anahtar kelime grubu yok.'}</p>
          )}

          <section className="card" id="yeni-grup">
            <h2 className="h2">Yeni grup oluştur</h2>
            <KwForm g={{ id: '', name: '', locale: dil || 'de', location: kwLoc || 'antalya', category: kwCat || '', target: '', keywords: [], note: '', purpose: isAds ? 'ads' : 'seo' }} pages={targetOptions(null)} action={saveKeywordGroup} />
          </section>
        </>
      ) : null}

      {tab === 'yonlendirme' ? (
        <div className="two">
          <section className="card card--flush">
            <div className="card-head pad" style={{ paddingBottom: 0 }}><h2 className="h2">Yönlendirmeler ({redirects.length})</h2></div>
            {redirects.length ? (
              <div className="table-scroll">
                <table className="tbl">
                  <thead><tr><th>Eski adres</th><th>Yeni adres</th><th>Tür</th><th>Kullanım</th><th><span className="sr-only">İşlem</span></th></tr></thead>
                  <tbody>
                    {redirects.map((r) => (
                      <tr key={r.id} style={!r.is_active ? { opacity: 0.55 } : undefined}>
                        <td style={{ wordBreak: 'break-all' }}><strong>{r.source_path}</strong>{r.notes ? <small className="muted" style={{ display: 'block' }}>{r.notes}</small> : null}</td>
                        <td style={{ wordBreak: 'break-all' }}>{r.target_path || '—'}</td>
                        <td><span className="chip">{r.status_code === 410 ? '410 Silindi' : r.status_code === 302 ? '302 Geçici' : '301 Kalıcı'}</span></td>
                        <td>{r.hits}</td>
                        <td className="nowrap">
                          <form action={toggleRedirect} style={{ display: 'inline' }}>
                            <input type="hidden" name="id" value={r.id} />
                            <input type="hidden" name="active" value={r.is_active ? '0' : '1'} />
                            <button className="linkbtn" type="submit">{r.is_active ? 'Durdur' : 'Etkinleştir'}</button>
                          </form>
                          {canDelete(profile.role) ? (
                            <form action={deleteRedirect} style={{ display: 'inline' }}>
                              <input type="hidden" name="id" value={r.id} />
                              <button className="linkbtn" type="submit">Sil</button>
                            </form>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">Henüz yönlendirme yok.</p>
            )}
          </section>
          <section className="card">
            <h2 className="h2">Yönlendirme ekle</h2>
            <form action={addRedirect} className="stack-sm">
              <label className="field">Eski adres<input className="inp" name="source" required placeholder="/magenverkleinerung-tuerkei" /></label>
              <label className="field">Yeni adres<input className="inp" name="target" placeholder="/de/adipositas-chirurgie" /></label>
              <label className="field">
                Tür
                <select className="inp" name="status_code" defaultValue="301">
                  <option value="301">301 – Kalıcı (SEO değeri aktarılır)</option>
                  <option value="302">302 – Geçici</option>
                  <option value="410">410 – Sayfa kaldırıldı (hedef gerekmez)</option>
                </select>
              </label>
              <label className="field">Not<input className="inp" name="notes" maxLength={200} placeholder="İsteğe bağlı" /></label>
              <button className="btn btn--primary" type="submit">Ekle</button>
            </form>
          </section>
        </div>
      ) : null}

      {tab === 'genel' ? (
        <div className="two">
          <section className="card">
            <h2 className="h2">İndeksleme</h2>
            <form action={saveGlobalSeo} className="stack-sm">
              <label className="check" style={{ alignItems: 'flex-start' }}>
                <input type="checkbox" name="noindex_all" defaultChecked={!!seo.noindex_all} />
                <span><strong>Siteyi arama motorlarından gizle</strong><br /><span className="muted">Tüm sayfalar noindex olur, site haritası boşalır.</span></span>
              </label>
              <div><button className="btn btn--primary" type="submit">Kaydet</button></div>
            </form>
          </section>
          <section className="card">
            <h2 className="h2">Dosyalar ve araçlar</h2>
            <ul className="evlist">
              <li style={{ gridTemplateColumns: '1fr auto' }}><span><strong>Site haritası</strong><small>{SITE_URL}/sitemap.xml · {stats.total - all.filter((p) => p.o.noindex && !p.off).length} adres</small></span><a className="btn btn--ghost btn--sm" href="/sitemap.xml" target="_blank" rel="noopener noreferrer">Aç ↗</a></li>
              <li style={{ gridTemplateColumns: '1fr auto' }}><span><strong>robots.txt</strong><small>/admin, /api ve bakım sayfası engelli</small></span><a className="btn btn--ghost btn--sm" href="/robots.txt" target="_blank" rel="noopener noreferrer">Aç ↗</a></li>
              <li style={{ gridTemplateColumns: '1fr auto' }}><span><strong>Search Console</strong><small>{cfg.tracking?.gsc ? 'Doğrulama kodu ekli' : 'Henüz bağlı değil'}</small></span><Link className="btn btn--ghost btn--sm" href="/admin/entegrasyonlar/search-console">Ayarla</Link></li>
              <li style={{ gridTemplateColumns: '1fr auto' }}><span><strong>Site dilleri</strong><small>{enabled.map((l) => LANG[l]).join(', ')}</small></span>{isAdmin(profile.role) ? <Link className="btn btn--ghost btn--sm" href="/admin/ayarlar#diller">Ayarla</Link> : <span />}</li>
            </ul>
          </section>
        </div>
      ) : null}
      {seo.updated_at ? <p className="hint">Son güncelleme: {formatDate(seo.updated_at)}</p> : null}
    </Shell>
  );
}

function KwForm({ g, pages, action }) {
  return (
    <form action={action} className="stack-sm" style={{ marginTop: 10 }}>
      <input type="hidden" name="id" value={g.id} />
      <label className="field">Grup adı<input className="inp" name="name" defaultValue={g.name} maxLength={80} required placeholder="ör. Obezite · İstanbul" /></label>
      <div className="form-grid">
        <label className="field">Dil<select className="inp" name="locale" defaultValue={g.locale}>{Object.entries(KW_LANG).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field">Konum<select className="inp" name="location" defaultValue={g.location}>{Object.entries(KW_LOCATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field">Tedavi<select className="inp" name="category" defaultValue={g.category}><option value="">—</option>{Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field">Kullanım<select className="inp" name="purpose" defaultValue={kwPurpose(g)}>{Object.entries(KW_PURPOSE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field">Hedef sayfa<select className="inp" name="target" defaultValue={g.target}>{pages.map((p) => <option key={p.path} value={p.path}>{p.path}</option>)}</select></label>
      </div>
      <label className="field">Anahtar kelimeler (her satıra bir tane)<textarea className="inp" name="keywords" rows={6} defaultValue={g.keywords.join('\n')} /></label>
      <label className="field">Not<input className="inp" name="note" defaultValue={g.note} maxLength={300} /></label>
      <div><button className="btn btn--primary btn--sm" type="submit">Kaydet</button></div>
    </form>
  );
}
