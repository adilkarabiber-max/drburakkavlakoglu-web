import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import Markdown from '@/components/Markdown';
import { getStaff } from '@/lib/admin';
import { approvePost, requestChanges, changeCover, rejectPost } from './actions';
import { approveFaq, approveAllFaq, changeFaq, rejectFaq } from '@/app/admin/sss/actions';

export const dynamic = 'force-dynamic';

const CAT = { bariatric: 'Obezite cerrahisi', metabolic: 'Metabolik cerrahi', oncologic: 'Onkolojik cerrahi' };
const OK = { onay: 'Makale onaylandı ve yayına alındı.', 'onay-tx': 'Makale onaylandı ve yayına alındı. Almanca, Arnavutça, Fransızca, Rusça ve Arapça versiyonları yarın sabah 08:47’de hazırlanıp yayına eklenecek.', duzelt: 'Düzeltme notunuz iletildi.', gorsel: 'Kapak görseli güncellendi.', sss: 'Soru onaylandı ve yayına alındı.', red: 'Reddedildi; yayına alınmayacak.', 'sss-hepsi': 'Tüm sorular onaylandı ve yayına alındı.' };
const ERR = { gorsel: 'Görsel JPG, PNG veya WEBP olmalı.', boyut: 'Görsel en fazla 5 MB olabilir.', yukleme: 'Görsel yüklenemedi, tekrar deneyin.' };

export default async function ApprovalPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="onay">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data } = await supabase
    .from('blog_posts')
    .select('id, locale, slug, title, excerpt, cover_url, cover_alt, body, category, focus_keyword, meta_title, meta_description, review_status, review_note, review_assignee, updated_at')
    .in('review_status', ['doctor', 'ready', 'changes'])
    .order('updated_at', { ascending: false })
    .limit(50);
  const posts = data || [];
  const { data: fq } = await supabase.from('faq_items').select('id, locale, question, answer, topic').eq('review_status', 'doctor').order('sort');
  const faqs = fq || [];
  const { data: qd } = await supabase
    .from('blog_posts')
    .select('id, title, locale, review_status, ai_tasks, translation_status')
    .order('updated_at', { ascending: false })
    .limit(500);
  const queued = (qd || []).filter((p) => p.review_status === 'submitted' || (Array.isArray(p.ai_tasks) && p.ai_tasks.length > 0) || ['requested', 'in_progress'].includes(p.translation_status));
  const waiting = posts.filter((p) => p.review_status !== 'changes');
  const changes = posts.filter((p) => p.review_status === 'changes');
  const fmt = (d) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;

  return (
    <Shell profile={profile} active="onay">
      <div className="page-head">
        <div>
          <span className="eyebrow">Makaleler</span>
          <h1 className="h1">Onayınızı bekleyenler</h1>
          <div className="appr-counts">
            <span className="chip chip--gold">Makale onay bekliyor: <b>{waiting.length}</b></span>
            <span className="chip chip--gold">Soru onay bekliyor: <b>{faqs.length}</b></span>
            <span className="chip chip--claude">Claude işlemi bekliyor: <b>{queued.length}</b></span>
          </div>
          <p className="muted">Makaleyi okuyun; uygunsa <b>Onayla ve yayınla</b>, değişiklik gerekiyorsa notunuzu yazıp <b>Düzeltme iste</b>’ye basın.</p>
        </div>
      </div>
      {OK[sp.ok] ? <p className="note-ok" role="status">{OK[sp.ok]}</p> : null}
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}

      {!waiting.length ? (
        <div className="card empty-card"><p className="muted">Şu an onay bekleyen makale yok.</p></div>
      ) : (
        <div className="appr-list">
          <h2 className="h2" style={{ margin: '6px 0 2px' }}>Makaleler · {waiting.length} makale onay bekliyor</h2>
          {waiting.map((p) => (
            <details key={p.id} className="card appr">
              <summary>
                {p.cover_url ? <img className="appr-thumb" src={p.cover_url} alt="" /> : <span className="appr-thumb appr-thumb--empty" aria-hidden="true" />}
                <div className="appr-sum">
                  <span className="appr-type">Makale</span>
                  <strong className="appr-title">{p.title}</strong>
                  <span className="muted appr-meta">{CAT[p.category] || 'Genel'} · {p.locale.toUpperCase()} · {words(p.body)} kelime · {fmt(p.updated_at)}</span>
                </div>
                <span className="chip chip--gold">Onay bekliyor</span>
              </summary>
              <div className="appr-body">
                <div className="appr-cover">
                  {p.cover_url ? <img src={p.cover_url} alt={p.cover_alt || ''} /> : <div className="appr-cover-empty muted">Kapak görseli yok</div>}
                  <form action={changeCover} className="appr-cover-form">
                    <input type="hidden" name="id" value={p.id} />
                    <label className="muted" htmlFor={`cv-${p.id}`}>Kapak görselini değiştir</label>
                    <input id={`cv-${p.id}`} className="inp" type="file" name="cover" accept="image/jpeg,image/png,image/webp" required />
                    <button className="btn btn--ghost" type="submit">Görseli yükle</button>
                    <span className="hint">Görsel de makaleyle birlikte onayınıza sunulur; beğenmezseniz buradan değiştirin ya da düzeltme notuna yazın.</span>
                  </form>
                </div>
                {p.excerpt ? <p className="appr-excerpt">{p.excerpt}</p> : null}
                <Markdown source={p.body} className="prose appr-prose" />
                <div className="appr-seo">
                  <span><b>Google başlığı:</b> {p.meta_title || p.title}</span>
                  <span><b>Google açıklaması:</b> {p.meta_description || '—'}</span>
                  <span><b>Anahtar kelime:</b> {p.focus_keyword || '—'}</span>
                </div>
                <div className="appr-actions">
                  <form action={approvePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn btn--gold" type="submit">Onayla ve yayınla</button>
                  </form>
                  <form action={requestChanges} className="appr-change">
                    <input type="hidden" name="id" value={p.id} />
                    <input className="inp" name="note" placeholder="Düzeltme notunuz (ör. 3. paragraftaki ifade değişsin)" maxLength={2000} />
                    <button className="btn btn--ghost" type="submit">Düzeltme iste</button>
                  </form>
                  <Link className="btn btn--ghost" href={`/admin/blog/${p.id}`}>Kendim düzenleyeyim</Link>
                  <form action={rejectPost}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn btn--reject" type="submit">Reddet</button>
                  </form>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}

      {faqs.length ? (
        <section style={{ marginTop: 22 }}>
          <div className="appr-faq-head">
            <h2 className="h2">Sık sorulan sorular · {faqs.length} soru onay bekliyor</h2>
            <form action={approveAllFaq}><button className="btn btn--gold" type="submit">Hepsini onayla ve yayınla</button></form>
          </div>
          <div className="appr-list">
            {faqs.map((f) => (
              <details key={f.id} className="card appr">
                <summary>
                  <div className="appr-sum">
                    <span className="appr-type appr-type--faq">Sık sorulan soru</span>
                    <strong className="appr-title">{f.question}</strong>
                    <span className="muted appr-meta">{f.topic || 'Genel'} · {f.locale.toUpperCase()}</span>
                  </div>
                  <span className="chip chip--gold">Onay bekliyor</span>
                </summary>
                <div className="appr-body">
                  <p className="appr-faq-a">{f.answer}</p>
                  <div className="appr-actions">
                    <form action={approveFaq}>
                      <input type="hidden" name="id" value={f.id} />
                      <button className="btn btn--gold" type="submit">Onayla ve yayınla</button>
                    </form>
                    <form action={changeFaq} className="appr-change">
                      <input type="hidden" name="id" value={f.id} />
                      <input className="inp" name="note" placeholder="Düzeltme notunuz" maxLength={2000} />
                      <button className="btn btn--ghost" type="submit">Düzeltme iste</button>
                    </form>
                    <Link className="btn btn--ghost" href={`/admin/sss?dil=${f.locale}`}>Kendim düzenleyeyim</Link>
                    <form action={rejectFaq}>
                      <input type="hidden" name="id" value={f.id} />
                      <button className="btn btn--reject" type="submit">Reddet</button>
                    </form>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card" style={{ marginTop: 18 }}>
        <h2 className="h2">Claude işlemi bekleyenler <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}>· her gün 08:47’de yapılır, sonra buraya onaya düşer</span></h2>
        {queued.length ? (
          <ul className="appr-changes">
            {queued.map((p) => (
              <li key={p.id}><Link href={`/admin/blog/${p.id}`}>{p.title}</Link><span className="muted"> — {p.locale.toUpperCase()}{p.review_status === 'submitted' ? ' · düzenleme + SEO + çeviri' : ''}{Array.isArray(p.ai_tasks) && p.ai_tasks.length ? ` · ${p.ai_tasks.length} görev` : ''}{['requested', 'in_progress'].includes(p.translation_status) ? ' · çeviri' : ''}</span></li>
            ))}
          </ul>
        ) : <p className="muted">Claude’un yapacağı iş yok.</p>}
      </section>

      {changes.length ? (
        <section className="card" style={{ marginTop: 18 }}>
          <h2 className="h2">Düzeltme istenenler</h2>
          <ul className="appr-changes">
            {changes.map((p) => (
              <li key={p.id}><Link href={`/admin/blog/${p.id}`}>{p.title}</Link><span className="muted"> — {p.review_note}</span></li>
            ))}
          </ul>
        </section>
      ) : null}
    </Shell>
  );
}
