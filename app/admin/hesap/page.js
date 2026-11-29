import Shell from '@/components/admin/Shell';
import { getStaff, ROLE_LABEL } from '@/lib/admin';
import { changeOwnPassword } from './actions';

export const dynamic = 'force-dynamic';

const ERR = { uzunluk: 'Yeni şifre en az 8 karakter olmalı.', ayni: 'Yeni şifreler aynı değil.', mevcut: 'Mevcut şifreniz hatalı.', kayit: 'Kaydedilemedi. Lütfen tekrar deneyin.' };

export default async function Account({ searchParams }) {
  const sp = (await searchParams) || {};
  const { profile, user } = await getStaff();
  return (
    <Shell profile={profile || { email: user.email }} active="account">
      <header className="page-head">
        <div>
          <span className="eyebrow">Hesabım</span>
          <h1 className="h1">{profile?.full_name || profile?.username}</h1>
          <p className="muted" style={{ margin: 0 }}>{profile?.username ? `Kullanıcı adı: ${profile.username}` : user.email} · {ROLE_LABEL[profile?.role] || ''}</p>
        </div>
      </header>
      {sp.ok ? <p className="note-ok" role="status">Şifreniz değiştirildi.</p> : null}
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}
      <section className="card" style={{ maxWidth: 520 }}>
        <h2 className="h2">Şifre değiştir</h2>
        <form action={changeOwnPassword} className="stack-sm">
          <label className="field">Mevcut şifre<input className="inp" type="password" name="current" required autoComplete="current-password" /></label>
          <label className="field">Yeni şifre<input className="inp" type="password" name="next" required minLength={8} autoComplete="new-password" /></label>
          <label className="field">Yeni şifre (tekrar)<input className="inp" type="password" name="again" required minLength={8} autoComplete="new-password" /></label>
          <button className="btn btn--primary" type="submit">Şifreyi değiştir</button>
        </form>
      </section>
    </Shell>
  );
}
