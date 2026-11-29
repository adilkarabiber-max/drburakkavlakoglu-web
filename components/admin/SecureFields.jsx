'use client';

import { useState } from 'react';

// Protected integration fields: read-only until the user confirms and re-enters their password.
// The verified password travels with the save so the server checks it again.
export default function SecureFields({ fields, values, title, verify, open }) {
  const [locked, setLocked] = useState(true);
  const [asking, setAsking] = useState(false);
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const unlock = async () => {
    if (!ok) return setErr('Önce onay kutusunu işaretleyin.');
    if (!pw) return setErr('Şifrenizi girin.');
    setBusy(true);
    setErr('');
    const r = await verify(pw);
    setBusy(false);
    if (r?.ok) { setLocked(false); setAsking(false); }
    else setErr(r?.error || 'Şifre doğrulanamadı.');
  };

  return (
    <>
      {fields.map((f) => (
        <label key={f.name} className="field">
          {f.label}
          <input className={`inp${locked ? ' inp--locked' : ''}`} name={f.name} defaultValue={values[f.name] || ''} placeholder={locked ? '' : f.ph} autoComplete="off" spellCheck={false} readOnly={locked} aria-readonly={locked} />
        </label>
      ))}

      {locked ? (
        <div className="secure-box">
          <strong>🔒 Korumalı ayar</strong>
          {!asking ? (
            <>
              <span className="hint">Bu alanlar kilitli. Değiştirmek ya da silmek için önce kilidi açın.</span>
              <div><button type="button" className="btn btn--ghost btn--sm" onClick={() => setAsking(true)}>Düzenlemek için kilidi aç</button></div>
            </>
          ) : (
            <>
              <span className="hint">Bu bağlantıyı değiştirmek sitenin {title} ölçümünü etkiler.</span>
              <label className="check" style={{ alignItems: 'flex-start' }}><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> Değişikliğin {title} ölçümünü etkileyeceğini biliyorum ve onaylıyorum.</label>
              <label className="field">Şifreniz<input className="inp" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); unlock(); } }} /></label>
              {err ? <p className="form-error" role="alert">{err}</p> : null}
              <div className="actions">
                <button type="button" className="btn btn--primary btn--sm" onClick={unlock} disabled={busy}>{busy ? 'Kontrol ediliyor…' : 'Kilidi aç'}</button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setAsking(false); setPw(''); setErr(''); }}>Vazgeç</button>
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <input type="hidden" name="confirm" value="on" />
          <input type="hidden" name="password" value={pw} />
          <p className="note-ok" role="status">Kilit açıldı. Değişiklikleri yapıp Kaydet'e basın.</p>
        </>
      )}

      <div className="actions">
        <button type="submit" className="btn btn--primary" disabled={locked}>Kaydet</button>
        <a className="btn btn--ghost" href={open} target="_blank" rel="noopener noreferrer">{title} panelini aç ↗</a>
      </div>
    </>
  );
}
