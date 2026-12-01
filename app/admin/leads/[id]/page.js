import { createAdminClient } from '@/lib/supabase/admin';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import Icon from '@/components/Icon';
import { getStaff, canSeeLeads, STATUS, STATUS_KEYS, formatDate, CAT_LABEL, initials, timeAgo, toLocalInput, dueLabel } from '@/lib/admin';
import { assignToMe, addActivity, deleteLead } from './actions';
import { canDelete } from '@/lib/roles';
import { updateCrm, moveLeadForm } from '../../crm/actions';
import { loadStages, stageOf } from '@/lib/crm-stages';
import ContactButtons from '@/components/admin/ContactButtons';
import StageSelect from '@/components/admin/StageSelect';
import { SOURCES, sourceOf } from '@/lib/crm';
import { channelLabel } from '@/lib/traffic';

export const dynamic = 'force-dynamic';

const ACTIVITY_LABEL = { note: 'Not', call: 'Telefon', whatsapp: 'WhatsApp', email: 'E-posta', status_change: 'Durum', offer: 'Teklif', document: 'Belge' };

export default async function LeadDetail({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="leads">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data: lead }, { data: activities }, { data: staff }] = await Promise.all([
    supabase
      .from('leads')
      .select('*, treatment_categories(key), profiles:assigned_to(full_name, email)')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('lead_activities')
      .select('id, type, body, meta, created_at, profiles:author_id(full_name, email)')
      .eq('lead_id', id)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('profiles').select('id, full_name, email').in('role', ['admin', 'developer', 'coordinator']).eq('is_active', true).order('full_name'),
  ]);
  if (!lead) notFound();

  const d = lead.details || {};
  let fileLinks = [];
  if (Array.isArray(d.files) && d.files.length) {
    let signed = null;
    try {
      ({ data: signed } = await createAdminClient().storage.from('lead-files').createSignedUrls(d.files.map((f) => f.path), 60 * 60));
    } catch {
      signed = null;
    }
    fileLinks = d.files.map((f, i) => ({ name: f.name, url: signed?.[i]?.signedUrl || null }));
  }
  const stages = await loadStages(supabase);
  const curStage = stages.find((x) => x.key === stageOf(lead, stages));

  const cat = lead.treatment_categories?.key;
  const GENDER = { male: 'Erkek', female: 'Kadın', na: 'Belirtilmedi' };
  const rows = [
    ['Tedavi kategorisi', CAT_LABEL[cat] || cat],
    ['Seçilen işlem', d.treatment_choice],
    ['Tercih edilen dönem', lead.preferred_period],
    ['Yaşadığı ülke', d.residence_country],
    d.height_cm ? ['Boy / Kilo / BMI', `${d.height_cm} cm · ${d.weight_kg || '—'} kg · BMI ${d.bmi || '—'}`] : null,
    d.comorbidities ? ['Mevcut hastalıklar', d.comorbidities.join(', ')] : null,
    ['Cinsiyet', GENDER[d.gender]],
    ['Yaş', d.age],
    lead.source?.meta_form ? ['Meta formu', lead.source.meta_form] : null,
    lead.source?.utm_campaign ? ['Kampanya', lead.source.utm_campaign] : null,
    ...Object.entries(d.meta_answers || {}).map(([k, v]) => [k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()), String(v)]),
  ].filter((r) => r && r[1]);

  return (
    <Shell profile={profile} active="leads">
      <Link href="/admin/crm" className="back">← CRM panosu</Link>
      {sp.yeni ? <p className="note-ok" role="status">Hasta kaydedildi ve CRM panosuna eklendi.</p> : null}

      <section className="card lead-hero">
        <span className="avatar avatar--gold">{initials(lead.full_name)}</span>
        <div>
          <span className="eyebrow">Talep #{lead.lead_no}</span>
          <h1 className="h1">{lead.full_name}</h1>
          <div className="lead-meta">
            <span className="badge" style={{ background: `${curStage.color}1A`, color: curStage.color }}>{curStage.label}</span>
            {cat ? <span className="chip chip--gold">{CAT_LABEL[cat] || cat}</span> : null}
            <span className="chip">{SOURCES[sourceOf(lead)]}</span>
            {lead.source?.traffic ? <span className="chip chip--gold" title={[lead.source.traffic_source, lead.source.utm_campaign].filter(Boolean).join(' · ')}>{channelLabel(lead.source.traffic)}{lead.source.traffic_source && lead.source.traffic_source !== 'direct' ? ` · ${lead.source.traffic_source}` : ''}</span> : null}
            <span className="chip">{lead.locale.toUpperCase()}</span>
            <span className="chip" title={formatDate(lead.created_at)}>{timeAgo(lead.created_at)}</span>
            {d.marketing_consent ? <span className="chip">Pazarlama izni var</span> : null}
          </div>
        </div>
        <div className="actions">
          <ContactButtons id={lead.id} phone={lead.phone_e164} whatsapp={lead.whatsapp} />
          {lead.email ? <a className="btn btn--ghost" href={`mailto:${lead.email}`}><Icon name="mail" size={18} />E-posta</a> : null}
        </div>
      </section>

      <div className="two two--wide">
        <div className="stack">
          <section className="card">
            <h2 className="h2">İletişim bilgileri</h2>
            <dl className="dl">
              <div><dt>Telefon</dt><dd>{lead.phone_e164}{lead.whatsapp ? ' · WhatsApp' : ''}</dd></div>
              <div><dt>E-posta</dt><dd>{lead.email || '—'}</dd></div>
              <div><dt>Danışman</dt><dd>{lead.profiles?.full_name || lead.profiles?.email || <span className="warn">Atanmadı</span>}</dd></div>
              <div><dt>Son temas</dt><dd>{formatDate(lead.last_contact_at)}</dd></div>
            </dl>
            {lead.assigned_to !== user.id ? (
              <form action={assignToMe}>
                <input type="hidden" name="id" value={lead.id} />
                <button className="btn btn--ghost btn--sm" type="submit">Bana ata</button>
              </form>
            ) : null}
          </section>

          <section className="card">
            <h2 className="h2">Tedavi bilgileri</h2>
            {rows.length ? (
              <dl className="dl">
                {rows.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
                {d.note ? <div className="dl-full"><dt>Hastanın notu</dt><dd className="pre" style={{ fontWeight: 400 }}>{d.note}</dd></div> : null}
              </dl>
            ) : (
              <p className="muted">Ek tedavi bilgisi girilmemiş.</p>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2 className="h2">Fotoğraf ve belgeler</h2>
              {fileLinks.length ? <span className="chip chip--gold">{fileLinks.length} dosya</span> : null}
            </div>
            {fileLinks.length ? (
              <div className="files">
                {fileLinks.map((f) =>
                  f.url ? (
                    <a key={f.name + f.url} href={f.url} target="_blank" rel="noopener noreferrer"><Icon name="file" size={18} />{f.name}</a>
                  ) : (
                    <span key={f.name}><Icon name="file" size={18} />{f.name} <small className="muted">(açılamadı)</small></span>
                  ),
                )}
                <p className="hint">Bağlantılar güvenlik için 1 saat geçerlidir.</p>
              </div>
            ) : (
              <p className="muted">Dosya yüklenmemiş.</p>
            )}
            <p className="hint">Onay metni {lead.consent_text_version} · {formatDate(lead.consent_at)}</p>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <h2 className="h2">Aşama</h2>
            <StageSelect action={moveLeadForm} id={lead.id} value={curStage.key} options={stages.map((x) => [x.key, x.label])} />
          </section>

          <section className="card">
            <div className="card-head">
              <h2 className="h2">CRM takibi</h2>
              {dueLabel(lead.next_action_at) ? <span className={`due due--${dueLabel(lead.next_action_at).tone}`}>{dueLabel(lead.next_action_at).text}</span> : null}
            </div>
            <form action={updateCrm} className="stack-sm">
              <input type="hidden" name="id" value={lead.id} />
              <label className="field">Sonraki adım<input className="inp" name="next_action" defaultValue={lead.next_action || ''} maxLength={200} placeholder="ör. Teklif gönder" /></label>
              <label className="field">Takip tarihi<input className="inp" type="datetime-local" name="next_action_at" defaultValue={toLocalInput(lead.next_action_at)} /></label>
              <label className="field">Planlanan tedavi tarihi<input className="inp" type="date" name="treatment_date" defaultValue={lead.treatment_date || ''} /></label>
              <label className="field">
                Danışman
                <select name="assigned_to" className="inp" defaultValue={lead.assigned_to || ''}>
                  <option value="">Atanmadı</option>
                  {(staff || []).map((s) => <option key={s.id} value={s.id}>{s.full_name || s.email}</option>)}
                </select>
              </label>
              <label className="field">
                Kaynak
                <select name="channel" className="inp" defaultValue={sourceOf(lead)}>
                  {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <button className="btn btn--primary" type="submit">Kaydet</button>
            </form>
          </section>

          <section className="card">
            <h2 className="h2">Not veya görüşme ekle</h2>
            <form action={addActivity} className="stack-sm">
              <input type="hidden" name="id" value={lead.id} />
              <label className="field">
                Tür
                <select name="type" className="inp" defaultValue="note">
                  <option value="note">Dahili not</option>
                  <option value="call">Telefon görüşmesi</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">E-posta</option>
                </select>
              </label>
              <label className="field">
                Açıklama
                <textarea name="body" className="inp" rows={3} required maxLength={4000} />
              </label>
              <button className="btn btn--primary" type="submit">Ekle</button>
            </form>
          </section>

          <section className="card">
            <h2 className="h2">Zaman çizelgesi</h2>
            {activities && activities.length ? (
              <ol className="timeline">
                {activities.map((a) => (
                  <li key={a.id}>
                    <strong>
                      {ACTIVITY_LABEL[a.type] || a.type}
                      {a.type === 'status_change' && a.meta?.to ? `: ${STATUS[a.meta.to]?.label || a.meta.to}` : ''}
                    </strong>
                    {a.body ? <p className="pre">{a.body}</p> : null}
                    <small className="muted">{a.profiles?.full_name || a.profiles?.email || 'Sistem'} · {formatDate(a.created_at)}</small>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">Henüz kayıt yok.</p>
            )}
          </section>
        </div>
      </div>
      {sp.hata === 'yetki' ? <p className="form-error" role="alert">Hasta silme yetkisi yalnızca web geliştiricide.</p> : null}
      {sp.hata === 'onay' ? <p className="form-error" role="alert">Silmek için kutuya büyük harflerle SIL yazın.</p> : null}
      {sp.hata === 'sil' ? <p className="form-error" role="alert">Hasta silinemedi. Lütfen tekrar deneyin.</p> : null}
      {canDelete(profile.role) ? (
        <details className="danger-row">
          <summary>Hastayı sil</summary>
          <form action={deleteLead}>
            <input type="hidden" name="id" value={lead.id} />
            <span className="muted">Hasta kaydı, notlar, aktiviteler ve yüklenen belgeler kalıcı olarak silinir; geri alınamaz. Onaylamak için <strong>SIL</strong> yazın.</span>
            <input className="inp" name="confirm" placeholder="SIL" autoComplete="off" style={{ maxWidth: 120 }} required />
            <button className="btn btn--danger" type="submit">Kalıcı olarak sil</button>
          </form>
        </details>
      ) : null}
    </Shell>
  );
}
