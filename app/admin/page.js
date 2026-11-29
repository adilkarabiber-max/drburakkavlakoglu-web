import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import StatusBadge from '@/components/admin/StatusBadge';
import Icon from '@/components/Icon';
import Flag from '@/components/Flag';
import DateRange from '@/components/admin/DateRange';
import LiveVisitors from '@/components/admin/LiveVisitors';
import { liveVisitors } from './live';
import { countryName } from '@/lib/audiences';
import { CHANNELS, channelLabel } from '@/lib/traffic';
import { buildTasks, TASK_LABEL } from '@/lib/tasks';
import ContactButtons from '@/components/admin/ContactButtons';
import NotifyBanner from '@/components/admin/NotifyBanner';
import { Glyph, SiteIcon } from '@/components/admin/SourceIcon';
import { getStaff, canSeeLeads, STATUS, STATUS_KEYS, formatDate, CAT_LABEL, EVENT, FORM_LABEL, initials, timeAgo } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const RANGES = [7, 30, 90];
const KEY_ACTIONS = ['form_submit', 'whatsapp_click', 'phone_click', 'email_click'];
const fmtN = (n) => Number(n || 0).toLocaleString('tr-TR');
const dayKey = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d);

export default async function Dashboard({ searchParams }) {
  const sp = (await searchParams) || {};
  // Range: ?bas=YYYY-MM-DD&bit=YYYY-MM-DD (Istanbul days, inclusive) or ?gun=7|30|90
  const todayStr = dayKey(new Date());
  const valid = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '') && !Number.isNaN(Date.parse(`${x}T00:00:00Z`));
  let bas;
  let bit;
  if (valid(sp.bas) && valid(sp.bit) && sp.bas <= sp.bit && sp.bit <= todayStr && (Date.parse(sp.bit) - Date.parse(sp.bas)) / 86400000 <= 400) {
    bas = sp.bas;
    bit = sp.bit;
  } else {
    const g = RANGES.includes(Number(sp.gun)) ? Number(sp.gun) : 30;
    bit = todayStr;
    bas = new Date(Date.parse(`${todayStr}T00:00:00Z`) - (g - 1) * 86400000).toISOString().slice(0, 10);
  }
  const fromTs = new Date(`${bas}T00:00:00+03:00`);
  const toTs = new Date(Date.parse(`${bit}T00:00:00+03:00`) + 86400000);
  const days = Math.round((toTs - fromTs) / 86400000);
  const rangeText = bas === bit ? bas.split('-').reverse().join('.') : `${bas.split('-').reverse().join('.')} – ${bit.split('-').reverse().join('.')}`;
  const { supabase, user, profile } = await getStaff();

  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="dashboard">
        <NoAccess email={user.email} />
      </Shell>
    );
  }

  const R = { p_from: fromTs.toISOString(), p_to: toTs.toISOString() };
  const top = (dim, type = 'page_view') => supabase.rpc('site_stats_top', { ...R, p_dim: dim, p_type: type });
  const [daily, topPages, waPages, recentEv, statusRes, periodRes, recentRes, totals, geoC, geoCity, devs, refs, live] = await Promise.all([
    supabase.rpc('site_stats_daily', R),
    top('path'),
    top('path', 'whatsapp_click'),
    supabase.from('site_events').select('id, type, path, label, created_at, country, city').not('type', 'in', '(page_view,form_step)').gte('created_at', R.p_from).lt('created_at', R.p_to).order('created_at', { ascending: false }).limit(12),
    supabase.from('leads').select('status').limit(5000),
    supabase.from('leads').select('id', { count: 'exact', head: true }).gte('created_at', R.p_from).lt('created_at', R.p_to),
    supabase.from('leads').select('id, lead_no, full_name, locale, status, created_at, details, treatment_categories(key)').order('created_at', { ascending: false }).limit(6),
    supabase.rpc('site_stats_totals', R),
    top('country'),
    top('city'),
    top('device'),
    top('referrer'),
    liveVisitors().catch(() => []),
  ]);
  const [chan, srcs, camps, leadSrc, openLeads] = await Promise.all([
    top('channel'),
    top('source'),
    top('campaign'),
    supabase.from('leads').select('source').gte('created_at', R.p_from).lt('created_at', R.p_to).limit(5000),
    supabase
      .from('leads')
      .select('id, full_name, status, phone_e164, whatsapp, next_action, next_action_at, created_at, last_contact_at, assigned_to, details, treatment_categories(key), profiles:assigned_to(full_name, email)')
      .not('status', 'in', '(completed,lost)')
      .or(`next_action_at.lte.${new Date(Date.now() + 86400000).toISOString()},and(status.eq.new,last_contact_at.is.null)`)
      .order('created_at', { ascending: true })
      .limit(300),
  ]);
  const mineOnly = sp.gorev === 'benim';
  const allTasks = buildTasks(openLeads.data || []);
  const tasks = mineOnly ? allTasks.filter((t) => t.lead.assigned_to === user.id) : allTasks;
  const taskCounts = { late: allTasks.filter((t) => t.kind === 'late' || t.kind === 'waiting').length, today: allTasks.filter((t) => t.kind === 'today').length, fresh: allTasks.filter((t) => t.kind === 'new' || t.kind === 'waiting').length };
  // Traffic channels (landing page views = sessions)
  const leadsByChannel = {};
  (leadSrc.data || []).forEach((l) => {
    const k = l.source?.traffic || (l.source?.manual ? null : 'direct');
    if (k) leadsByChannel[k] = (leadsByChannel[k] || 0) + 1;
  });
  const chRows = (chan.data || []).map((r) => ({ key: r.k, sessions: Number(r.n), visitors: Number(r.visitors), leads: leadsByChannel[r.k] || 0 }));
  Object.keys(leadsByChannel).forEach((k) => { if (!chRows.some((r) => r.key === k)) chRows.push({ key: k, sessions: 0, visitors: 0, leads: leadsByChannel[k] }); });
  chRows.sort((a, b) => b.sessions - a.sessions || b.leads - a.leads);
  const chTotal = chRows.reduce((n, r) => n + r.sessions, 0);
  const liveRows = live;
  const visitors = Number(totals.data?.[0]?.visitors || 0);

  // Site events
  const tot = {};
  Object.keys(EVENT).forEach((k) => (tot[k] = 0));
  const perDay = {};
  (daily.data || []).forEach((r) => {
    tot[r.type] = (tot[r.type] || 0) + Number(r.n);
    const d = (perDay[r.day] ||= { pv: 0, ev: 0, vis: 0 });
    if (r.type === 'page_view') {
      d.pv += Number(r.n);
      d.vis = Number(r.visitors || 0);
    }
    if (KEY_ACTIONS.includes(r.type)) d.ev += Number(r.n);
  });

  const completion = tot.form_start ? Math.round((tot.form_submit / tot.form_start) * 100) : 0;

  // Leads
  const counts = {};
  STATUS_KEYS.forEach((k) => (counts[k] = 0));
  (statusRes.data || []).forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
  const total = (statusRes.data || []).length;
  const booked = counts.booked + counts.completed;
  const conversion = total ? Math.round((booked / total) * 1000) / 10 : 0;

  const kpis = [
    { k: 'visitors', label: 'Ziyaretçi', v: fmtN(visitors), sub: `${fmtN(tot.page_view)} sayfa görüntüleme`, ic: 'globe' },
    { k: 'form_start', v: fmtN(tot.form_start), sub: `${fmtN(tot.cta_click)} başvuru butonu tıklaması`, ic: 'clipboard' },
    { k: 'form_submit', v: fmtN(tot.form_submit), sub: 'Başarıyla gönderilen form', ic: 'check', gold: true },
    { k: 'rate', label: 'Form tamamlama', v: `%${completion}`, sub: 'Gönderme ÷ başlatma', ic: 'pulse', gold: true },
    { k: 'whatsapp_click', v: fmtN(tot.whatsapp_click), sub: 'WhatsApp butonlarına', ic: 'whatsapp', wa: true },
    { k: 'phone_click', label: 'Telefon & e-posta', v: fmtN(tot.phone_click + tot.email_click), sub: `${fmtN(tot.phone_click)} arama · ${fmtN(tot.email_click)} e-posta`, ic: 'phone' },
  ];

  return (
    <Shell profile={profile} active="dashboard">
      <div className="page-head">
        <div>
          <span className="eyebrow">Genel Bakış</span>
          <h1 className="h1">Hoş geldiniz{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</h1>
          <p className="muted" style={{ margin: 0 }}>Sitedeki hareketler ve gelen hasta talepleri · {rangeText}</p>
        </div>
        <div className="actions">
          <DateRange from={bas} to={bit} today={todayStr} />
          <Link href="/admin/leads?status=new" className="btn btn--primary">Yeni talepler ({counts.new})</Link>
        </div>
      </div>

      <NotifyBanner />

      <section className="card tasks">
        <div className="card-head">
          <h2 className="h2">Yapılacaklar{allTasks.length ? <span className="tasks-n">{allTasks.length}</span> : null}</h2>
          <nav className="seg seg--sm" aria-label="Görev filtresi">
            <Link href={`/admin?${new URLSearchParams({ ...(sp.bas ? { bas: bas, bit: bit } : {}) }).toString()}`} className={!mineOnly ? 'on' : ''}>Tümü</Link>
            <Link href={`/admin?${new URLSearchParams({ gorev: 'benim', ...(sp.bas ? { bas: bas, bit: bit } : {}) }).toString()}`} className={mineOnly ? 'on' : ''}>Bana atananlar</Link>
          </nav>
        </div>
        {allTasks.length ? (
          <div className="tasks-sum">
            <span className={taskCounts.late ? 'late' : ''}><b>{taskCounts.late}</b> gecikmiş</span>
            <span><b>{taskCounts.today}</b> bugün takip</span>
            <span><b>{taskCounts.fresh}</b> dönüş bekleyen talep</span>
          </div>
        ) : null}
        {tasks.length ? (
          <ul className="tasks-list">
            {tasks.slice(0, 8).map((t) => (
              <li key={`${t.kind}-${t.id}`}>
                <span className={`due due--${TASK_LABEL[t.kind].tone}`}>{TASK_LABEL[t.kind].text}</span>
                <span className="tasks-who">
                  <Link href={`/admin/leads/${t.id}`} className="strong-link">{t.lead.full_name}</Link>
                  <small>
                    {t.title}
                    {t.lead.details?.treatment_choice || CAT_LABEL[t.lead.treatment_categories?.key] ? ` · ${t.lead.details?.treatment_choice || CAT_LABEL[t.lead.treatment_categories?.key]}` : ''}
                    {t.kind === 'new' || t.kind === 'waiting' ? ` · ${timeAgo(t.lead.created_at)}` : ` · ${formatDate(new Date(t.at).toISOString())}`}
                    {t.lead.profiles ? ` · ${t.lead.profiles.full_name || t.lead.profiles.email}` : ' · atanmadı'}
                  </small>
                </span>
                <ContactButtons id={t.id} phone={t.lead.phone_e164} whatsapp={t.lead.whatsapp} size="sm" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">{mineOnly ? 'Size atanmış bekleyen iş yok.' : 'Bekleyen iş yok. Geciken takip veya dönüş bekleyen talep bulunmuyor.'}</p>
        )}
        {tasks.length > 8 ? <Link href="/admin/crm" className="side-link">+{tasks.length - 8} iş daha · CRM panosu →</Link> : null}
      </section>

      <LiveVisitors initial={liveRows} />

      <div className="kpis kpis--6">
        {kpis.map((x) => (
          <div key={x.k} className="card kpi">
            <span className="kpi-top">
              {x.label || EVENT[x.k].label}
              <span className={`kpi-ic${x.gold ? ' kpi-ic--gold' : ''}${x.wa ? ' kpi-ic--wa' : ''}`}><Icon name={x.ic} size={18} /></span>
            </span>
            <strong>{x.v}</strong>
            <small>{x.sub}</small>
          </div>
        ))}
      </div>


      <div className="two">
        <section className="card">
          <h2 className="h2">Son hareketler</h2>
          {recentEv.data && recentEv.data.length ? (
            <ul className="evlist">
              {recentEv.data.map((e) => (
                <li key={e.id}>
                  <span className={`kpi-ic${e.type === 'whatsapp_click' ? ' kpi-ic--wa' : e.type === 'form_submit' ? ' kpi-ic--gold' : ''}`}><Icon name={EVENT[e.type]?.icon || 'pulse'} size={17} /></span>
                  <span>
                    <strong>{EVENT[e.type]?.label || e.type}</strong>
                    <small>{[FORM_LABEL[e.label] || e.label, e.path, [e.city, e.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}</small>
                  </span>
                  <small className="nowrap">{timeAgo(e.created_at)}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Bu aralıkta form, WhatsApp veya telefon hareketi yok.</p>
          )}
        </section>
        <div className="stack">
          <section className="card">
            <h2 className="h2">En çok görüntülenen sayfalar</h2>
            <TopList rows={topPages.data} />
          </section>
          <section className="card">
            <h2 className="h2">WhatsApp’a tıklanan sayfalar</h2>
            <TopList rows={waPages.data} gold />
          </section>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2 className="h2">Trafik kaynakları</h2>
          <small className="muted">Siteye giriş (oturum) bazında</small>
        </div>
        {chRows.length ? (
          <>
            <div className="ch-bar" role="img" aria-label="Kanal dağılımı">
              {chRows.filter((r) => r.sessions).map((r) => (
                <span key={r.key} style={{ width: `${(r.sessions / chTotal) * 100}%`, background: CHANNELS[r.key]?.color || '#9AA5B5' }} title={`${channelLabel(r.key)}: %${Math.round((r.sessions / chTotal) * 100)}`} />
              ))}
            </div>
            <div className="table-scroll">
              <table className="tbl ch-tbl">
                <thead><tr><th>Kanal</th><th className="num">Oturum</th><th className="num">Pay</th><th className="num">Ziyaretçi</th><th className="num">Talep</th><th className="num">Dönüşüm</th></tr></thead>
                <tbody>
                  {chRows.map((r) => (
                    <tr key={r.key}>
                      <td><span className="ch-name"><span className="ch-ic" style={{ color: CHANNELS[r.key]?.color || '#9AA5B5', background: `${CHANNELS[r.key]?.color || '#9AA5B5'}1A` }}><Glyph k={r.key} size={16} /></span>{channelLabel(r.key)}</span></td>
                      <td className="num">{fmtN(r.sessions)}</td>
                      <td className="num">{chTotal ? `%${Math.round((r.sessions / chTotal) * 100)}` : '—'}</td>
                      <td className="num">{fmtN(r.visitors)}</td>
                      <td className="num"><strong>{fmtN(r.leads)}</strong></td>
                      <td className="num">{r.sessions ? `%${((r.leads / r.sessions) * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="empty">Bu aralıkta kanal verisi yok. Kanal bilgisi 25 Kasım 2026’dan itibaren toplanıyor.</p>
        )}
      </section>

      <div className="two two--even">
        <section className="card">
          <h2 className="h2">Kaynak / ortam</h2>
          <TopList rows={(srcs.data || []).map((r) => ({ ...r, site: r.k, k: r.k === 'direct' ? 'Doğrudan' : r.k2 ? `${r.k} / ${r.k2}` : r.k }))} kind="site" />
        </section>
        <section className="card">
          <h2 className="h2">Kampanyalar</h2>
          {camps.data && camps.data.length ? <TopList rows={(camps.data || []).map((r) => ({ ...r, site: r.k2, k: r.k2 ? `${r.k} · ${r.k2}` : r.k }))} kind="site" gold /> : <p className="empty">Bu aralıkta UTM etiketli kampanya trafiği yok.</p>}
        </section>
      </div>

      <div className="geo-grid">
        <section className="card">
          <h2 className="h2">Ülkeler</h2>
          <TopList rows={geoC.data} kind="country" />
        </section>
        <section className="card">
          <h2 className="h2">Şehirler</h2>
          <TopList rows={geoCity.data} kind="city" />
        </section>
        <section className="card">
          <h2 className="h2">Cihazlar</h2>
          <TopList rows={devs.data} kind="device" />
        </section>
        <section className="card">
          <h2 className="h2">Yönlendiren siteler</h2>
          <TopList rows={(refs.data || []).map((r) => ({ ...r, site: r.k }))} kind="site" />
        </section>
      </div>

      <div className="page-head" style={{ marginTop: 8 }}>
        <div>
          <span className="eyebrow">Hasta talepleri</span>
          <h2 className="h1" style={{ fontSize: 22 }}>Talepler ve satış hunisi</h2>
        </div>
        <Link href="/admin/leads" className="btn btn--ghost">Tüm talepler →</Link>
      </div>

      <div className="kpis">
        <div className="card kpi"><span className="kpi-top">Bu aralıkta talep<span className="kpi-ic kpi-ic--gold"><Icon name="clipboard" size={18} /></span></span><strong>{fmtN(periodRes.count)}</strong></div>
        <div className="card kpi"><span className="kpi-top">Toplam talep<span className="kpi-ic"><Icon name="user" size={18} /></span></span><strong>{fmtN(total)}</strong></div>
        <div className="card kpi"><span className="kpi-top">Rezervasyon + tamamlanan<span className="kpi-ic"><Icon name="calendar" size={18} /></span></span><strong>{fmtN(booked)}</strong></div>
        <div className="card kpi"><span className="kpi-top">Dönüşüm oranı<span className="kpi-ic kpi-ic--gold"><Icon name="pulse" size={18} /></span></span><strong>%{conversion.toLocaleString('tr-TR')}</strong></div>
      </div>

      <div className="two">
        <section className="card card--flush">
          <div className="card-head pad" style={{ paddingBottom: 0 }}><h2 className="h2">Son talepler</h2></div>
          {recentRes.data && recentRes.data.length ? (
            <div className="table-scroll">
              <table className="tbl">
                <thead><tr><th>Hasta</th><th>Tedavi</th><th>Durum</th><th>Tarih</th></tr></thead>
                <tbody>
                  {recentRes.data.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <span className="who">
                          <span className="avatar avatar--gold">{initials(l.full_name)}</span>
                          <span><Link href={`/admin/leads/${l.id}`} className="strong-link">{l.full_name}</Link><small>#{l.lead_no} · {l.locale.toUpperCase()}</small></span>
                        </span>
                      </td>
                      <td>{l.details?.treatment_choice || CAT_LABEL[l.treatment_categories?.key] || '—'}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td className="nowrap">{timeAgo(l.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">Henüz talep yok. Sitedeki formlardan gelen talepler burada görünecek.</p>
          )}
        </section>
        <section className="card">
          <h2 className="h2">Satış hunisi</h2>
          <div className="funnel">
            {STATUS_KEYS.map((k) => (
              <Link key={k} href={`/admin/leads?status=${k}`} className="funnel-row">
                <span>{STATUS[k].label}</span>
                <span className="bar"><span style={{ width: `${total ? Math.max(4, Math.round((counts[k] / total) * 100)) : 0}%` }} /></span>
                <strong>{counts[k]}</strong>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <p className="hint">Site hareketleri çerezsiz sayılır; IP adresi saklanmaz, konum yalnızca ülke/şehir düzeyindedir ve ziyaretçiler günlük değişen anonim bir kodla sayılır. Bot trafiği filtrelenir; rakamlar Google Analytics ile birebir aynı olmayabilir.</p>
    </Shell>
  );
}

const DEVICE = { mobile: 'Mobil', tablet: 'Tablet', desktop: 'Masaüstü' };

function TopList({ rows, gold, kind }) {
  if (!rows || !rows.length) return <p className="empty">Bu aralıkta veri yok.</p>;
  const max = Math.max(...rows.map((r) => Number(r.n)));
  const label = (r) => {
    const k = r.k ?? r.path;
    if (kind === 'country') return k === '—' ? 'Bilinmiyor' : countryName(k);
    if (kind === 'city') return k === '—' ? 'Bilinmiyor' : k;
    if (kind === 'device') return DEVICE[k] || 'Bilinmiyor';
    if (kind === 'site' && (k === '—' || k === 'Doğrudan')) return 'Doğrudan';
    return k;
  };
  const flag = (r) => (kind === 'country' && r.k !== '—' ? r.k : kind === 'city' ? r.k2 : null);
  return (
    <div className="funnel">
      {rows.map((r) => (
        <div key={`${r.k ?? r.path}-${r.k2 || ''}`} className="funnel-row" style={{ gridTemplateColumns: 'minmax(0,1.3fr) 1fr 44px' }}>
          <span className="top-k" title={label(r)}>
            {flag(r) ? <Flag code={flag(r)} width={18} /> : null}
            {kind === 'device' ? <Glyph k={r.k} size={17} /> : null}
            {kind === 'site' ? <SiteIcon source={r.site} size={18} /> : null}
            <span>{label(r)}</span>
          </span>
          <span className={gold ? 'bar bar--gold' : 'bar'}><span style={{ width: `${Math.max(4, (Number(r.n) / max) * 100)}%` }} /></span>
          <strong title={r.visitors !== undefined ? `${r.visitors} ziyaretçi` : undefined}>{fmtN(kind ? r.visitors ?? r.n : r.n)}</strong>
        </div>
      ))}
    </div>
  );
}
