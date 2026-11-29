import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff, ROLE_LABEL, initials, formatDate } from '@/lib/admin';
import { isAdmin, canDelete } from '@/lib/roles';
import { createUser, updateUser, resetPassword } from './actions';

export const dynamic = 'force-dynamic';

const ROLE_HELP = {
  developer: 'Tam yetki: her şey, silme ve kaldırma dahil. Kullanıcıların şifresini sıfırlayabilir.',
  admin: 'Her şey: talepler, CRM, içerik, entegrasyonlar, ayarlar. Silme ve kaldırma yapamaz.',
  coordinator: 'Hasta talepleri, CRM ve hedef kitleler. Ayarlara erişemez.',
  editor: 'Blog, SEO ve site içeriği. Hasta verilerini göremez.',
};
const ERR = {
  bicim: 'Rol geçersiz.',
  kadi: 'Kullanıcı adı 3–30 karakter olmalı; küçük harf, rakam, nokta, tire veya alt çizgi içerebilir.',
  sifre: 'Şifre en az 8 karakter olmalı.',
  var: 'Bu kullanıcı adı zaten kullanılıyor.',
  kayit: 'Kaydedilemedi. Lütfen tekrar deneyin.',
  kendi: 'Kendi rolünüzü veya erişiminizi buradan değiştiremezsiniz.',
  gelistirici: 'Web geliştirici rolü ve şifre sıfırlama yalnızca web geliştiricinin yetkisinde.',
  pasif: 'Kullanıcıyı pasife almak yalnızca web geliştiricinin yetkisinde.',
};

export default async function Users({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!(profile?.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="users">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const dev = canDelete(profile.role);
  const roles = Object.keys(ROLE_HELP).filter((r) => dev || r !== 'developer');
  const { data: users } = await supabase.from('profiles').select('id, full_name, email, username, role, is_active, created_at').order('created_at');

  return (
    <Shell profile={profile} active="users">
      <div className="page-head">
        <div>
          <span className="eyebrow">Yönetim</span>
          <h1 className="h1">Kullanıcılar</h1>
          <p className="muted" style={{ margin: 0 }}>Panele erişebilecek ekip üyeleri ve yetkileri. Giriş kullanıcı adı ve şifre ile yapılır.</p>
        </div>
      </div>

      {sp.ok ? <p className="note-ok" role="status">Kaydedildi.</p> : null}
      {sp.sifre ? <p className="note-ok" role="status">Yeni şifre kaydedildi. Kişiye güvenli bir yoldan iletin.</p> : null}
      {sp.eklendi ? <p className="note-ok" role="status">Kullanıcı oluşturuldu. Giriş bilgileri: kullanıcı adı <strong>{sp.eklendi}</strong> ve belirlediğiniz şifre. Bunları kişiye güvenli bir yoldan iletin; kişi ilk girişten sonra şifresini değiştirebilir.</p> : null}
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}

      <div className="two">
        <section className="card card--flush">
          <div className="card-head pad" style={{ paddingBottom: 0 }}><h2 className="h2">Ekip ({(users || []).length})</h2></div>
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>Kullanıcı</th><th>Rol</th><th>Erişim</th><th><span className="sr-only">Kaydet</span></th></tr></thead>
              <tbody>
                {(users || []).map((u) => {
                  const me = u.id === user.id;
                  const locked = !dev && u.role === 'developer';
                  return (
                    <tr key={u.id}>
                      <td>
                        <span className="who">
                          <span className="avatar">{initials(u.full_name || u.username || u.email)}</span>
                          <span><strong>{u.full_name || u.username}{me ? ' (siz)' : ''}</strong><small>{u.username ? `@${u.username}` : u.email} · {formatDate(u.created_at)}</small></span>
                        </span>
                      </td>
                      {me || locked ? (
                        <>
                          <td><span className="chip chip--gold">{ROLE_LABEL[u.role] || 'Rol yok'}</span></td>
                          <td><span className={u.is_active ? 'badge badge--on' : 'badge badge--off'}>{u.is_active ? 'Aktif' : 'Pasif'}</span></td>
                          <td />
                        </>
                      ) : (
                        <td colSpan={3}>
                          <form action={updateUser} className="user-row">
                            <input type="hidden" name="id" value={u.id} />
                            <label className="sr-only" htmlFor={`r-${u.id}`}>Rol</label>
                            <select id={`r-${u.id}`} name="role" className="inp" defaultValue={u.role || 'coordinator'}>
                              {roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                            </select>
                            {dev || !u.is_active ? (
                              <label className="check"><input type="checkbox" name="is_active" defaultChecked={u.is_active} /> Aktif</label>
                            ) : (
                              <input type="hidden" name="is_active" value="on" />
                            )}
                            <button className="btn btn--ghost btn--sm" type="submit">Kaydet</button>
                          </form>
                          {dev ? (
                            <details className="pw-reset">
                              <summary>Şifre sıfırla</summary>
                              <form action={resetPassword} className="user-row">
                                <input type="hidden" name="id" value={u.id} />
                                <input className="inp" type="password" name="password" minLength={8} required autoComplete="new-password" placeholder="Yeni şifre (en az 8 karakter)" />
                                <button className="btn btn--ghost btn--sm" type="submit">Kaydet</button>
                              </form>
                            </details>
                          ) : null}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2 className="h2">Kullanıcı ekle</h2>
          <form action={createUser} className="stack-sm">
            <label className="field">Ad Soyad<input className="inp" name="full_name" maxLength={120} autoComplete="off" /></label>
            <label className="field">Kullanıcı adı<input className="inp" name="username" required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9._\-]{2,29}" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="ör. ayse.yilmaz" /></label>
            <label className="field">Şifre<input className="inp" name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
            <label className="field">
              Rol
              <select name="role" className="inp" defaultValue="coordinator">
                {roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </label>
            <ul className="role-help">
              {roles.map((r) => <li key={r}><strong>{ROLE_LABEL[r]}:</strong> {ROLE_HELP[r]}</li>)}
            </ul>
            <button className="btn btn--primary" type="submit">Kullanıcıyı oluştur</button>
            <p className="hint">E-posta gerekmez. Kullanıcı adı küçük harf, rakam, nokta, tire ve alt çizgiden oluşur. Belirlediğiniz şifreyi kişiye güvenli bir yoldan iletin.</p>
          </form>
        </section>
      </div>
    </Shell>
  );
}
