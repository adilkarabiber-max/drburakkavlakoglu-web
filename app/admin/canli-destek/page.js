import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import AutoRefresh from '@/components/admin/AutoRefresh';
import { getStaff, formatDate } from '@/lib/admin';
import { isAdmin } from '@/lib/roles';
import { sendReply, setThreadStatus, toLead } from './actions';

export const dynamic = 'force-dynamic';

const LANG = { de: 'DE', tr: 'TR', en: 'EN', es: 'ES' };
const ERR = { telefon: 'Telefon numarası CRM için çözülemedi (ülke kodu eksik olabilir). Kişiyi CRM → Yeni hasta ile elle ekleyin.', crm: 'CRM’e aktarılamadı. Lütfen tekrar deneyin.', 1: 'Mesaj gönderilemedi.' };
const waNum = (c) => {
  let s = String(c || '').replace(/[^\d+]/g, '');
  if (s.startsWith('00')) s = s.slice(2);
  return s.replace(/^\+/, '');
};

export default async function LiveSupport({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!(profile?.is_active && (isAdmin(profile.role) || profile.role === 'coordinator'))) {
    return (
      <Shell profile={profile || { email: user.email }} active="chat">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const filter = sp.f === 'kapali' ? 'closed' : sp.f === 'tumu' ? null : 'open';
  let q = supabase.from('chat_threads').select('id, name, contact, locale, country, page, status, unread_staff, last_message_at, last_preview, lead_id').order('last_message_at', { ascending: false }).limit(100);
  if (filter) q = q.eq('status', filter);
  const { data: threads } = await q;
  const list = threads || [];
  const selId = /^[0-9a-f-]{36}$/i.test(sp.t || '') ? sp.t : list[0]?.id;
  let sel = list.find((x) => x.id === selId) || null;
  let msgs = [];
  if (selId) {
    if (!sel) sel = (await supabase.from('chat_threads').select('*').eq('id', selId).maybeSingle()).data;
    msgs = (await supabase.from('chat_messages').select('id, sender, body, created_at').eq('thread_id', selId).order('id').limit(300)).data || [];
    if (sel?.unread_staff) await supabase.from('chat_threads').update({ unread_staff: 0 }).eq('id', selId);
  }
  const tab = (key, label) => (
    <Link href={`/admin/canli-destek${key ? `?f=${key}` : ''}`} className={(sp.f || '') === key ? 'chip chip--gold' : 'chip'}>{label}</Link>
  );

  return (
    <Shell profile={profile} active="chat">
      <AutoRefresh ms={6000} />
      <header className="page-head">
        <div>
          <span className="eyebrow">İletişim</span>
          <h1 className="h1">Canlı Destek</h1>
          <p className="muted" style={{ margin: 0 }}>Sitedeki sohbet kutusundan gelen talepler. Cevabınız, ziyaretçi sitedeyken sohbet kutusunda görünür.</p>
        </div>
        <div className="lcx-tabs">{tab('', 'Açık')}{tab('kapali', 'Kapalı')}{tab('tumu', 'Tümü')}</div>
      </header>
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}

      <div className="lcx">
        <aside className="card card--flush lcx-list">
          {list.length ? list.map((x) => (
            <Link key={x.id} href={`/admin/canli-destek?t=${x.id}${sp.f ? `&f=${sp.f}` : ''}`} className={`lcx-item${x.id === selId ? ' lcx-item--on' : ''}`}>
              <span className="lcx-top"><strong>{x.name || 'Ziyaretçi'}</strong>{x.unread_staff ? <span className="nv-count">{x.unread_staff}</span> : null}</span>
              <small className="lcx-prev">{x.last_preview}</small>
              <small className="muted">{LANG[x.locale]}{x.country ? ` · ${x.country}` : ''} · {formatDate(x.last_message_at)}{x.lead_id ? ' · CRM’de' : ''}</small>
            </Link>
          )) : <p className="empty">Henüz {filter === 'closed' ? 'kapalı ' : ''}görüşme yok. Sitedeki sohbet kutusundan gelen talepler burada görünür.</p>}
        </aside>

        {sel ? (
          <section className="card lcx-chat">
            <div className="lcx-head">
              <div>
                <h2 className="h2" style={{ margin: 0 }}>{sel.name || 'Ziyaretçi'}</h2>
                <small className="muted">{sel.contact || '—'} · {LANG[sel.locale]}{sel.country ? ` · ${sel.country}` : ''}{sel.page ? ` · ${sel.page}` : ''}</small>
              </div>
              <div className="lcx-acts">
                {sel.contact ? <a className="btn btn--sm btn--wa" href={`https://wa.me/${waNum(sel.contact)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a> : null}
                {sel.contact ? <a className="btn btn--ghost btn--sm" href={`tel:${String(sel.contact).replace(/[^\d+]/g, '')}`}>Ara</a> : null}
                {sel.lead_id ? (
                  <Link className="btn btn--ghost btn--sm" href={`/admin/leads/${sel.lead_id}`}>CRM kaydı →</Link>
                ) : (
                  <form action={toLead}><input type="hidden" name="id" value={sel.id} /><button className="btn btn--primary btn--sm" type="submit">CRM’e aktar</button></form>
                )}
                <form action={setThreadStatus}>
                  <input type="hidden" name="id" value={sel.id} />
                  <input type="hidden" name="to" value={sel.status === 'open' ? 'closed' : 'open'} />
                  <button className="btn btn--ghost btn--sm" type="submit">{sel.status === 'open' ? 'Kapat' : 'Yeniden aç'}</button>
                </form>
              </div>
            </div>
            <div className="lcx-msgs">
              {msgs.map((m) => (
                <div key={m.id} className={`lcx-msg lcx-msg--${m.sender}`}>
                  <p>{m.body}</p>
                  <time>{m.sender === 'staff' ? 'Esviora · ' : ''}{formatDate(m.created_at)}</time>
                </div>
              ))}
            </div>
            <form action={sendReply} className="lcx-reply">
              <input type="hidden" name="id" value={sel.id} />
              <textarea className="inp" name="body" rows={2} maxLength={2000} placeholder="Cevabınızı yazın… (ziyaretçi sitedeyse sohbet kutusunda görür; değilse WhatsApp ya da telefonla ulaşın)" required />
              <button className="btn btn--primary" type="submit">Gönder</button>
            </form>
          </section>
        ) : null}
      </div>
    </Shell>
  );
}
