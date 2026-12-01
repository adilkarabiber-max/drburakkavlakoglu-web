import Link from 'next/link';
import CrmTabs from '@/components/admin/CrmTabs';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import StatusBadge from '@/components/admin/StatusBadge';
import { loadStages, stageOf } from '@/lib/crm-stages';
import FilterBar from '@/components/admin/FilterBar';
import Icon from '@/components/Icon';
import { SOURCES, sourceOf } from '@/lib/crm';
import { getStaff, canSeeLeads, STATUS, STATUS_KEYS, CAT_LABEL, initials, timeAgo, formatDate } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const CATS = Object.keys(CAT_LABEL);

export default async function LeadsPage({ searchParams }) {
  const { supabase, user, profile } = await getStaff();
  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="leads">
        <NoAccess email={user.email} />
      </Shell>
    );
  }

  const sp = (await searchParams) || {};
  const status = STATUS_KEYS.includes(sp.status) ? sp.status : null;
  const cat = CATS.includes(sp.kat) ? sp.kat : null;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 60) : '';
  const kaynak = SOURCES[sp.kaynak] ? sp.kaynak : null;

  let query = supabase
    .from('leads')
    .select(`id, lead_no, full_name, locale, phone_e164, email, whatsapp, status, stage, created_at, last_contact_at, details, source, assigned_to, treatment_categories${cat ? '!inner' : ''}(key), profiles:assigned_to(full_name, email)`)
    .order('created_at', { ascending: false })
    .limit(300);
  if (cat) query = query.eq('treatment_categories.key', cat);
  if (status) query = query.eq('status', status);
  if (q) {
    const safe = q.replace(/[%,()*]/g, ' ');
    query = query.or(`full_name.ilike.%${safe}%,phone_e164.ilike.%${safe}%,email.ilike.%${safe}%`);
  }
  const [{ data: rawLeads, error }, { data: all }, stages] = await Promise.all([query, supabase.from('leads').select('status').limit(5000), loadStages(supabase)]);
  const leads = (rawLeads || []).filter((l) => !kaynak || sourceOf(l) === kaynak);
  const counts = {};
  (all || []).forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
  return (
    <Shell profile={profile} active="leads">
      <CrmTabs active="leads" newCount={counts.new || 0} />
      {sp.silindi ? <p className="note-ok" role="status">Hasta kaydı kalıcı olarak silindi.</p> : null}
      <div className="page-head">
        <div>
          <span className="eyebrow">CRM</span>
          <h1 className="h1">Talepler &amp; Hastalar</h1>
          <p className="muted" style={{ margin: 0 }}>Sitedeki tüm formlardan gelen başvurular · {(all || []).length} kayıt</p>
        </div>
        <Link href="/admin/crm/yeni" className="btn btn--gold">Yeni hasta ekle</Link>
      </div>

      <FilterBar
        search={{ name: 'q', label: 'Ara', placeholder: 'İsim, telefon veya e-posta…', value: q }}
        fields={[
          { name: 'status', label: 'Durum', value: status, options: STATUS_KEYS.map((k) => [k, `${STATUS[k].label} (${counts[k] || 0})`]) },
          { name: 'kat', label: 'Tedavi', value: cat, options: CATS.map((k) => [k, CAT_LABEL[k]]) },
          { name: 'kaynak', label: 'Kaynak', value: kaynak, options: Object.entries(SOURCES) },
        ]}
        count={`${leads.length} talep`}
      />

      <section className="card card--flush">
        {error ? <p className="form-error" style={{ margin: 16 }}>Veriler yüklenemedi: {error.message}</p> : null}
        {leads && leads.length ? (
          <div className="table-scroll">
            <table className="tbl tbl--cards">
              <thead>
                <tr><th>Hasta</th><th>Tedavi</th><th>İletişim</th><th>Danışman</th><th>Durum</th><th>Geliş</th><th><span className="sr-only">Aç</span></th></tr>
              </thead>
              <tbody>
                {leads.map((l) => {
                  const d = l.details || {};
                  return (
                    <tr key={l.id}>
                      <td>
                        <span className="who">
                          <span className="avatar avatar--gold">{initials(l.full_name)}</span>
                          <span>
                            <Link href={`/admin/leads/${l.id}`} className="strong-link">{l.full_name}</Link>
                            <small>#{l.lead_no} · {l.locale.toUpperCase()}{d.residence_country ? ` · ${d.residence_country}` : ''} · {SOURCES[sourceOf(l)]}</small>
                          </span>
                        </span>
                      </td>
                      <td>
                        <span className="chip">{CAT_LABEL[l.treatment_categories?.key] || 'Genel'}</span>
                        {d.treatment_choice ? <small className="muted" style={{ display: 'block', marginTop: 4 }}>{d.treatment_choice}</small> : null}
                      </td>
                      <td className="nowrap">
                        {l.phone_e164}
                        {l.whatsapp ? <span className="chip" style={{ marginLeft: 6, background: '#E3F4EA', color: '#12804A' }}>WA</span> : null}
                        {Array.isArray(d.files) && d.files.length ? <span className="chip chip--gold" style={{ marginLeft: 6 }}>{d.files.length} dosya</span> : null}
                      </td>
                      <td>{l.profiles?.full_name || l.profiles?.email || <span className="warn">Atanmadı</span>}</td>
                      <td>{(() => { const st = stages.find((x) => x.key === stageOf(l, stages)); return <span className="badge" style={{ background: `${st.color}1A`, color: st.color }}>{st.label}</span>; })()}</td>
                      <td className="nowrap" title={formatDate(l.created_at)}>{timeAgo(l.created_at)}</td>
                      <td><Link href={`/admin/leads/${l.id}`} className="btn btn--ghost btn--sm" aria-label={`${l.full_name} talebini aç`}><Icon name="arrow" size={16} /></Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">Bu filtrede talep yok.</p>
        )}
      </section>
    </Shell>
  );
}
