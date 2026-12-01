import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff } from '@/lib/admin';
import { submitArticle } from '../actions';

export const dynamic = 'force-dynamic';

const ERR = { baslik: 'Lütfen bir başlık yazın.', metin: 'Metin çok kısa görünüyor.', kayit: 'Kaydedilemedi, lütfen tekrar deneyin.' };
const CATS = [['bariatric', 'Obezite cerrahisi'], ['metabolic', 'Metabolik cerrahi'], ['oncologic', 'Onkolojik cerrahi'], ['', 'Diğer']];

export default async function WriteArticle({ searchParams }) {
  const sp = (await searchParams) || {};
  const { user, profile } = await getStaff();
  if (!profile?.is_active || !['admin', 'developer', 'editor'].includes(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="blog">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  if (sp.ok) {
    return (
      <Shell profile={profile} active="blog">
        <div className="card write-done">
          <span className="done-icon" aria-hidden="true">✓</span>
          <h1 className="h1">Makaleniz gönderildi</h1>
          <p className="muted">SEO düzenlemesi ve çevirisi yapıldıktan sonra sizin onayınızla yayınlanacak.</p>
          <div className="write-done-btns">
            <Link href="/admin/blog/yaz" className="btn btn--gold">Yeni makale yaz</Link>
            <Link href="/admin/blog" className="btn btn--ghost">Makalelere dön</Link>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell profile={profile} active="blog">
      <Link href="/admin/blog" className="back">← Makaleler</Link>
      <div className="page-head"><div><span className="eyebrow">Makaleler</span><h1 className="h1">Makale yaz</h1></div></div>
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}
      <form action={submitArticle} className="card write-form">
        <label className="write-l">
          <span>Başlık</span>
          <input name="title" className="inp write-title" required maxLength={160} placeholder="Örn. Tüp mide ameliyatından sonra beslenme" />
        </label>
        <fieldset className="write-cats">
          <legend>Konu</legend>
          {CATS.map(([v, l], i) => (
            <label key={l}><input type="radio" name="category" value={v} defaultChecked={i === 0} /><span>{l}</span></label>
          ))}
        </fieldset>
        <label className="write-l">
          <span>Metin</span>
          <textarea name="body" className="inp write-body" required rows={22} placeholder="Makalenizi buraya yazın veya yapıştırın. Paragrafları boş satırla ayırmanız yeterli." />
        </label>
        <label className="write-l">
          <span>Not <small>(isteğe bağlı)</small></span>
          <input name="note" className="inp" maxLength={1000} placeholder="Örn. Kaynak olarak şu makaleyi ekleyelim…" />
        </label>
        <div className="write-foot">
          <p className="muted">Başlık, açıklama ve SEO ayarları ekibimiz tarafından yapılır; yayından önce size onaya gelir.</p>
          <button type="submit" className="btn btn--gold write-send">Onaya gönder</button>
        </div>
      </form>
    </Shell>
  );
}
