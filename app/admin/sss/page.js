import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff } from '@/lib/admin';
import { saveFaq, deleteFaq } from './actions';

export const dynamic = 'force-dynamic';

const LANG = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', sq: 'Arnavutça', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' };
const OK = { save: 'Kaydedildi.', publish: 'Yayına alındı. Diğer dillere çevirisi sabah 08:47’de yapılır.', review: 'Onaya gönderildi.', unpublish: 'Yayından kaldırıldı.', sil: 'Silindi.' };
const STATUS = (f) => (f.review_status === 'doctor' ? ['chip--gold', 'Onay bekliyor'] : f.review_status === 'changes' ? ['', 'Düzeltme istendi'] : f.review_status === 'rejected' ? ['chip--bad', 'Reddedildi'] : f.status === 'published' ? ['chip--ok', 'Yayında'] : ['', 'Taslak']);

function FaqForm({ f, locale, back }) {
  return (
    <form action={saveFaq} className="faq-form">
      {f ? <input type="hidden" name="id" value={f.id} /> : <input type="hidden" name="locale" value={locale} />}
      <input type="hidden" name="back" value={back} />
      <label className="field"><span>Soru</span><input className="inp" name="question" defaultValue={f?.question || ''} maxLength={300} required /></label>
      <label className="field"><span>Cevap</span><textarea className="inp" name="answer" rows={5} defaultValue={f?.answer || ''} maxLength={4000} required /></label>
      <div className="faq-form-row">
        <label className="field"><span>Konu (isteğe bağlı)</span><input className="inp" name="topic" defaultValue={f?.topic || ''} maxLength={60} placeholder="ör. Ameliyat sonrası" /></label>
        <label className="field"><span>Sıra</span><input className="inp" name="sort" type="number" defaultValue={f?.sort ?? 100} /></label>
      </div>
      <div className="appr-actions">
        <button className="btn btn--gold" name="intent" value="publish" type="submit">Kaydet ve yayınla</button>
        <button className="btn btn--ghost" name="intent" value="review" type="submit">Onaya gönder</button>
        <button className="btn btn--ghost" name="intent" value="save" type="submit">Taslak olarak kaydet</button>
        {f?.status === 'published' ? <button className="btn btn--ghost" name="intent" value="unpublish" type="submit">Yayından kaldır</button> : null}
      </div>
    </form>
  );
}

export default async function FaqAdmin({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="sss">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const locale = LANG[sp.dil] ? sp.dil : 'tr';
  const { data } = await supabase.from('faq_items').select('id, locale, question, answer, topic, sort, status, review_status, review_note, translation_status').eq('locale', locale).order('sort').order('created_at');
  const items = data || [];
  const { data: all } = await supabase.from('faq_items').select('locale');
  const counts = (all || []).reduce((m, r) => ({ ...m, [r.locale]: (m[r.locale] || 0) + 1 }), {});
  const back = `/admin/sss?dil=${locale}`;
  const pub = items.filter((f) => f.status === 'published').length;
  const wait = items.filter((f) => f.review_status === 'doctor').length;

  return (
    <Shell profile={profile} active="sss">
      <div className="page-head">
        <div>
          <span className="eyebrow">İçerik</span>
          <h1 className="h1">Sık Sorulan Sorular</h1>
          <p className="muted" style={{ margin: 0 }}>Sitedeki “Sık sorulan sorular” sayfasında görünen sorular. Türkçe bir soru yayınlandığında diğer dillere çevirisi her sabah 08:47’de otomatik eklenir.</p>
        </div>
      </div>
      {OK[sp.ok] ? <p className="note-ok" role="status">{OK[sp.ok]}</p> : null}
      {sp.hata ? <p className="form-error" role="alert">Soru ve cevap boş olamaz.</p> : null}

      <div className="chips" style={{ marginBottom: 14 }}>
        {Object.entries(LANG).map(([k, v]) => (
          <a key={k} href={`/admin/sss?dil=${k}`} className={`chip${k === locale ? ' chip--ok' : ''}`}>{v} · {counts[k] || 0}</a>
        ))}
      </div>

      <div className="kpis">
        <div className="card kpi"><span className="kpi-top">Toplam soru</span><strong>{items.length}</strong><small>{LANG[locale]}</small></div>
        <div className="card kpi"><span className="kpi-top">Yayında</span><strong>{pub}</strong><small>sitede görünüyor</small></div>
        <div className="card kpi"><span className="kpi-top">Onay bekleyen</span><strong>{wait}</strong><small><a href="/admin/onay">Onay Bekleyenler →</a></small></div>
      </div>

      <details className="card faq-new" style={{ marginTop: 18 }}>
        <summary className="h2">+ Yeni soru ekle</summary>
        <FaqForm locale={locale} back={back} />
      </details>

      <div className="appr-list" style={{ marginTop: 18 }}>
        {!items.length ? <div className="card empty-card"><p className="muted">Bu dilde henüz soru yok.</p></div> : null}
        {items.map((f) => {
          const [cls, label] = STATUS(f);
          return (
            <details key={f.id} className="card appr">
              <summary>
                <div className="appr-sum">
                  <strong className="appr-title">{f.question}</strong>
                  <span className="muted appr-meta">{f.topic || 'Genel'} · sıra {f.sort}{f.translation_status === 'requested' ? ' · çeviri sırada' : ''}</span>
                </div>
                <span className={`chip ${cls}`}>{label}</span>
              </summary>
              <div className="appr-body">
                {f.review_note ? <p className="note-warn">Not: {f.review_note}</p> : null}
                <FaqForm f={f} locale={locale} back={back} />
                <form action={deleteFaq} style={{ marginTop: 10 }}>
                  <input type="hidden" name="id" value={f.id} />
                  <button className="linkish" type="submit">Bu soruyu sil</button>
                </form>
              </div>
            </details>
          );
        })}
      </div>
    </Shell>
  );
}
