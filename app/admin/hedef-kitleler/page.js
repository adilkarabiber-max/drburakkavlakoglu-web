import { isAdmin as isAdminRole } from '@/lib/roles';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import StatusBadge from '@/components/admin/StatusBadge';
import Icon from '@/components/Icon';
import { getStaff, canSeeLeads, CAT_LABEL, initials, timeAgo, formatDate } from '@/lib/admin';
import { groupCustomers, filterCustomers, countryName } from '@/lib/audiences';

export const dynamic = 'force-dynamic';

const RANGES = [7, 30, 90];
const LANG = { de: 'Almanca', tr: 'Türkçe', en: 'İngilizce', es: 'İspanyolca' };
const FORMS = [
  { key: 'hero-hero', name: 'Hızlı form', where: 'Anasayfa ve tedavi sayfaları', steps: 1 },
  { key: 'inquiry', name: 'Detaylı başvuru formu', where: 'Başvuru sayfası · 3 adım', steps: 3, stepNames: ['Tedavi', 'Detaylar', 'İletişim'] },
  { key: 'hair', name: 'Saç analizi formu', where: 'Saç ekimi sayfası · 3 adım', steps: 3, stepNames: ['Cinsiyet', 'Bölge ve yaş', 'İletişim'] },
];
const fmtN = (n) => Number(n || 0).toLocaleString('tr-TR');
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

export default async function Audiences({ searchParams }) {
  const sp = (await searchParams) || {};
  const days = RANGES.includes(Number(sp.gun)) ? Number(sp.gun) : 30;
  const kat = Object.keys(CAT_LABEL).includes(sp.kat) ? sp.kat : null;
  const dil = LANG[sp.dil] ? sp.dil : null;
  const ulke = /^[A-Z]{2}$|^OTHER$/.test(sp.ulke || '') ? sp.ulke : null;
  const izin = sp.izin === '1';

  const { supabase, user, profile } = await getStaff();
  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="audiences">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const isAdmin = isAdminRole(profile.role);

  const [forms, leadsRes] = await Promise.all([
    supabase.rpc('site_event_forms', { p_days: days }),
    supabase.from('leads').select('id, full_name, phone_e164, email, locale, status, created_at, details, treatment_categories(key)').order('created_at', { ascending: false }).limit(10000),
  ]);

  // Abandoned / completed forms (anonymous counts)
  const ev = {};
  (forms.data || []).forEach((r) => (ev[`${r.type}:${r.label}`] = Number(r.n)));
  const formRows = FORMS.map((f) => {
    const started = ev[`form_start:${f.key}`] || 0;
    const done = ev[`form_submit:${f.key}`] || 0;
    const steps = f.steps > 1 ? [started, ...Array.from({ length: f.steps - 1 }, (_, i) => ev[`form_step:${f.key}-${i + 2}`] || 0)] : null;
    return { ...f, started, done, open: Math.max(0, started - done), steps };
  });
  const tStart = formRows.reduce((a, f) => a + f.started, 0);
  const tDone = formRows.reduce((a, f) => a + f.done, 0);

  // Customers from submitted forms
  const all = groupCustomers(leadsRes.data || []);
  const list = filterCustomers(all, { kat, dil, izin, ulke });
  const count = (fn) => {
    const m = {};
    all.forEach((c) => fn(c).forEach((k) => k && (m[k] = (m[k] || 0) + 1)));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  const byCat = count((c) => [...c.cats]);
  const byLang = count((c) => [c.locale]);
  const byCountry = count((c) => [c.country]).slice(0, 8);
  const marketing = all.filter((c) => c.marketing).length;
  const repeat = all.filter((c) => c.count > 1).length;
  const booked = all.filter((c) => c.booked).length;

  const q = (o) => {
    const p = new URLSearchParams();
    const cur = { gun: days !== 30 ? days : null, kat, dil, ulke, izin: izin ? '1' : null, ...o };
    Object.entries(cur).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return `/admin/hedef-kitleler${s ? `?${s}` : ''}`;
  };
  const exportHref = `/admin/hedef-kitleler/export?${new URLSearchParams({ ...(kat ? { kat } : {}), ...(dil ? { dil } : {}), ...(ulke && ulke !== 'OTHER' ? { ulke } : {}) })}`;
  const exportCount = list.filter((c) => c.marketing).length;

  return (
    <Shell profile={profile} active="audiences">
      <div className="page-head">
        <div>
          <span className="eyebrow">Hedef kitleler</span>
          <h1 className="h1">Formlar ve müşteriler</h1>
          <p className="muted" style={{ margin: 0 }}>Yarım bırakılan ve tamamlanan formlar, formu gönderen kişilerden oluşan müşteri listesi.</p>
        </div>
        <nav className="seg" aria-label="Zaman aralığı">
          {RANGES.map((r) => (
            <Link key={r} href={q({ gun: r === 30 ? null : r })} className={r === days ? 'on' : ''}>{r} gün</Link>
          ))}
        </nav>
      </div>

      {/* Forms */}
      <div className="kpis">
        <div className="card kpi"><span className="kpi-top">Başlatılan form<span className="kpi-ic"><Icon name="clipboard" size={18} /></span></span><strong>{fmtN(tStart)}</strong><small>Son {days} gün</small></div>
        <div className="card kpi"><span className="kpi-top">Tamamlanan form<span className="kpi-ic kpi-ic--gold"><Icon name="check" size={18} /></span></span><strong>{fmtN(tDone)}</strong><small>Başarıyla gönderilen</small></div>
        <div className="card kpi"><span className="kpi-top">Yarım bırakılan<span className="kpi-ic"><Icon name="route" size={18} /></span></span><strong>{fmtN(Math.max(0, tStart - tDone))}</strong><small>Başlayıp göndermeyen</small></div>
        <div className="card kpi"><span className="kpi-top">Tamamlama oranı<span className="kpi-ic kpi-ic--gold"><Icon name="pulse" size={18} /></span></span><strong>%{pct(tDone, tStart)}</strong><small>Tamamlanan ÷ başlatılan</small></div>
      </div>

      <section className="card card--flush">
        <div className="card-head pad" style={{ paddingBottom: 0 }}>
          <h2 className="h2">Form bazında yarım bırakma</h2>
        </div>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>Form</th><th>Başlatan</th><th>Gönderen</th><th>Yarım bırakan</th><th>Tamamlama</th><th>Adım adım (kaç kişi ulaştı)</th></tr></thead>
            <tbody>
              {formRows.map((f) => (
                <tr key={f.key}>
                  <td><strong>{f.name}</strong><small className="muted" style={{ display: 'block' }}>{f.where}</small></td>
                  <td>{fmtN(f.started)}</td>
                  <td>{fmtN(f.done)}</td>
                  <td>{fmtN(f.open)}</td>
                  <td style={{ minWidth: 140 }}>
                    <span className="bar bar--gold" style={{ display: 'block', marginBottom: 4 }}><span style={{ width: `${pct(f.done, f.started)}%` }} /></span>
                    <small>%{pct(f.done, f.started)}</small>
                  </td>
                  <td>
                    {f.steps ? (
                      <span className="stepline">
                        {f.steps.map((n, i) => (
                          <span key={i} className="chip">{i + 1}. {f.stepNames[i]}: <b>{fmtN(n)}</b></span>
                        ))}
                        <span className="chip chip--gold">Gönderildi: <b>{fmtN(f.done)}</b></span>
                      </span>
                    ) : <span className="muted">Tek adım</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint pad" style={{ paddingTop: 0 }}>Yarım bırakılan formlar anonim sayılır: gönderilmeyen formlara yazılan isim ve telefonlar kaydedilmez (KVKK/DSGVO – kişi onay vermeden veri saklanamaz). Bu nedenle bu kişiler müşteri listesine girmez.</p>
      </section>

      {/* Customers */}
      <div className="page-head" style={{ marginTop: 8 }}>
        <div>
          <span className="eyebrow">Müşteriler</span>
          <h2 className="h1" style={{ fontSize: 22 }}>Formu gönderen kişiler</h2>
          <p className="muted" style={{ margin: 0 }}>Aynı telefon numarasıyla gelen talepler tek müşteri olarak birleştirilir.</p>
        </div>
        {isAdmin ? (
          <a className={exportCount ? 'btn btn--gold' : 'btn btn--ghost'} href={exportCount ? exportHref : undefined} aria-disabled={!exportCount || undefined}>
            <Icon name="file" size={18} />Reklam kitlesi indir (CSV · {exportCount})
          </a>
        ) : null}
      </div>

      <div className="kpis">
        <div className="card kpi"><span className="kpi-top">Toplam müşteri<span className="kpi-ic"><Icon name="user" size={18} /></span></span><strong>{fmtN(all.length)}</strong><small>{fmtN((leadsRes.data || []).length)} talepten</small></div>
        <div className="card kpi"><span className="kpi-top">Pazarlama izni<span className="kpi-ic kpi-ic--gold"><Icon name="mail" size={18} /></span></span><strong>{fmtN(marketing)}</strong><small>Reklam kitlesine eklenebilir</small></div>
        <div className="card kpi"><span className="kpi-top">Tekrar başvuran<span className="kpi-ic"><Icon name="route" size={18} /></span></span><strong>{fmtN(repeat)}</strong><small>Birden fazla talep</small></div>
        <div className="card kpi"><span className="kpi-top">Rezervasyon yapan<span className="kpi-ic kpi-ic--gold"><Icon name="calendar" size={18} /></span></span><strong>{fmtN(booked)}</strong><small>Rezervasyon veya tamamlandı</small></div>
      </div>

      <div className="seg-grid">
        <section className="card">
          <h2 className="h2">Tedaviye göre</h2>
          <Dist rows={byCat.map(([k, n]) => ({ k, label: CAT_LABEL[k] || k, n, href: q({ kat: kat === k ? null : k }), on: kat === k }))} total={all.length} />
        </section>
        <section className="card">
          <h2 className="h2">Ülkeye göre</h2>
          <Dist rows={byCountry.map(([k, n]) => ({ k, label: countryName(k), n, href: q({ ulke: ulke === k ? null : k }), on: ulke === k }))} total={all.length} gold />
        </section>
        <section className="card">
          <h2 className="h2">Dile göre</h2>
          <Dist rows={byLang.map(([k, n]) => ({ k, label: LANG[k] || k, n, href: q({ dil: dil === k ? null : k }), on: dil === k }))} total={all.length} />
        </section>
      </div>

      <nav className="tabs" aria-label="Müşteri filtreleri">
        <Link href={q({ izin: izin ? null : '1' })} className={izin ? 'tab tab--on' : 'tab'}>Sadece pazarlama izni olanlar</Link>
        {kat ? <Link href={q({ kat: null })} className="tab tab--on">{CAT_LABEL[kat]} ×</Link> : null}
        {ulke ? <Link href={q({ ulke: null })} className="tab tab--on">{countryName(ulke)} ×</Link> : null}
        {dil ? <Link href={q({ dil: null })} className="tab tab--on">{LANG[dil]} ×</Link> : null}
        <span className="tab" style={{ cursor: 'default' }}>{fmtN(list.length)} müşteri</span>
      </nav>

      <section className="card card--flush">
        {list.length ? (
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>Müşteri</th><th>İlgilendiği tedavi</th><th>Ülke · Dil</th><th>Talep</th><th>Son durum</th><th>İzin</th><th>Son talep</th></tr></thead>
              <tbody>
                {list.slice(0, 300).map((c) => (
                  <tr key={c.key}>
                    <td>
                      <span className="who">
                        <span className="avatar avatar--gold">{initials(c.name)}</span>
                        <span><Link href={`/admin/leads/${c.id}`} className="strong-link">{c.name}</Link><small>{c.phone}{c.email ? ` · ${c.email}` : ''}</small></span>
                      </span>
                    </td>
                    <td>
                      {[...c.cats].map((k) => <span key={k} className="chip" style={{ marginRight: 4 }}>{CAT_LABEL[k] || k}</span>)}
                      {c.choices.size ? <small className="muted" style={{ display: 'block', marginTop: 4 }}>{[...c.choices].join(', ')}</small> : null}
                    </td>
                    <td className="nowrap">{countryName(c.country) || '—'} · {(c.locale || '').toUpperCase()}</td>
                    <td>{c.count}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{c.marketing ? <span className="badge badge--on">Var</span> : <span className="badge badge--off">Yok</span>}</td>
                    <td className="nowrap" title={formatDate(c.last)}>{timeAgo(c.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">{all.length ? 'Bu filtrede müşteri yok.' : 'Henüz form gönderen müşteri yok. Sitedeki formlardan gelen kişiler burada listelenecek.'}</p>
        )}
      </section>
      {isAdmin ? <p className="hint">CSV dosyası Google Ads “Müşteri Eşleştirme” ve Meta “Özel Hedef Kitle” formatındadır (Email, Phone, First Name, Last Name, Country) ve yalnızca pazarlama izni veren kişileri içerir. Sağlık verisi (tedavi, BMI vb.) dosyaya yazılmaz.</p> : null}
    </Shell>
  );
}

function Dist({ rows, total, gold }) {
  if (!rows.length) return <p className="empty" style={{ padding: 12 }}>Henüz veri yok.</p>;
  return (
    <div className="funnel">
      {rows.map((r) => (
        <Link key={r.k} href={r.href} className={`funnel-row${r.on ? ' funnel-row--on' : ''}`} style={{ gridTemplateColumns: 'minmax(0,1.2fr) 1fr 36px' }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
          <span className={gold ? 'bar bar--gold' : 'bar'}><span style={{ width: `${Math.max(4, pct(r.n, total))}%` }} /></span>
          <strong>{r.n}</strong>
        </Link>
      ))}
    </div>
  );
}
