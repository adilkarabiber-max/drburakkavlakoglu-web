import { isAdmin } from '@/lib/roles';
import { notFound } from 'next/navigation';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff } from '@/lib/admin';
import { findIntegration, isConnected } from '@/lib/integrations';
import SecureFields from '@/components/admin/SecureFields';
import { saveTracking, verifyIntegrationPassword } from '../actions';

export const dynamic = 'force-dynamic';

export default async function IntegrationPage({ params, searchParams }) {
  const { k } = await params;
  const sp = (await searchParams) || {};
  const it = findIntegration(k);
  if (!it) notFound();
  const { supabase, user, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active={`int-${k}`}>
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data } = await supabase.from('site_settings').select('value, updated_at').eq('key', 'tracking').maybeSingle();
  const v = data?.value || {};
  const on = isConnected(it, v);
  const bad = String(sp.hata || '').split(',').filter(Boolean);
  const badLabels = it.fields.filter((f) => bad.includes(f.name)).map((f) => f.label);

  return (
    <Shell profile={profile} active={`int-${k}`}>
      <header className="page-head">
        <div className="int-title">
          <span className="int-logo"><img src={it.logo} alt="" width="34" height="34" /></span>
          <div>
            <span className="eyebrow">Entegrasyonlar</span>
            <h1 className="h1">{it.title}</h1>
          </div>
        </div>
        <span className={on ? 'badge badge--on' : 'badge badge--off'}>{on ? 'Bağlı' : 'Bağlı değil'}</span>
      </header>

      {sp.ok ? <p className="note-ok" role="status">Kaydedildi. Sitede en geç 1 dakika içinde aktif olur.</p> : null}
      {bad.includes('kayit') ? <p className="form-error" role="alert">Kaydedilemedi. Lütfen tekrar deneyin.</p> : null}
      {bad.includes('sifre') ? <p className="form-error" role="alert">Şifre doğrulanamadı. Değişiklik kaydedilmedi.</p> : null}
      {bad.includes('onay') ? <p className="form-error" role="alert">Kaydetmek için değişikliği onaylamanız gerekiyor.</p> : null}
      {badLabels.length ? <p className="form-error" role="alert">Geçersiz biçim: {badLabels.join(', ')}. Değişiklik kaydedilmedi.</p> : null}

      <div>
        <form action={saveTracking} className="card">
          <input type="hidden" name="slug" value={it.slug} />
          <h2 className="h2">Bağlantı bilgileri</h2>
          {it.secure ? (
            <SecureFields fields={it.fields} values={v} title={it.title} verify={verifyIntegrationPassword} open={it.open} />
          ) : (
            <>
              {it.fields.map((f) => f.type === 'check' ? (
                <label key={f.name} className="check">
                  <input type="checkbox" name={f.name} defaultChecked={v[f.name] === '1'} /> {f.label}
                </label>
              ) : (
                <label key={f.name} className="field">
                  {f.label}
                  <input className="inp" name={f.name} defaultValue={v[f.name] || ''} placeholder={f.ph} autoComplete="off" spellCheck={false} />
                </label>
              ))}
              <div className="actions">
                <button type="submit" className="btn btn--primary">Kaydet</button>
                <a className="btn btn--ghost" href={it.open} target="_blank" rel="noopener noreferrer">{it.title} panelini aç ↗</a>
              </div>
            </>
          )}
          <p className="hint">{it.note}</p>
          {data?.updated_at ? <p className="hint">Son güncelleme: {new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(data.updated_at))}</p> : null}
        </form>
      </div>
    </Shell>
  );
}
