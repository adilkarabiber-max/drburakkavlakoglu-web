'use client';
// One-time setup: the first panel account is created here by its owner (username + password they choose).
// Works only with the setup link and only while no account exists.
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function FirstSetup() {
  const [form, setForm] = useState({ full_name: '', username: '', password: '', password2: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const token = new URLSearchParams(window.location.search).get('t') || '';
    const u = form.username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(u)) return setError('Kullanıcı adı 3–30 karakter: küçük harf, rakam, nokta, tire veya alt çizgi.');
    if (form.password.length < 8) return setError('Şifre en az 8 karakter olmalı.');
    if (form.password !== form.password2) return setError('Şifreler aynı değil.');
    setLoading(true);
    const { error: err } = await createClient().rpc('bootstrap_first_admin', { p_token: token, p_username: u, p_password: form.password, p_full_name: form.full_name.trim() });
    setLoading(false);
    if (err) return setError(err.message || 'Hesap oluşturulamadı.');
    setDone(u);
  }

  return (
    <div className="login">
      <div className="login-bg" aria-hidden="true" />
      <form className="card login-card" onSubmit={onSubmit} aria-busy={loading}>
        <img className="login-logo" src="/logo-200.png" alt="Prof. Dr. Burak Kavlakoğlu" width="213" height="48" />
        <p className="eyebrow" style={{ textAlign: 'center', margin: 0 }}>Yönetim Paneli</p>
        <h1 className="h1">İlk hesabı oluştur</h1>
        {done ? (
          <>
            <p style={{ textAlign: 'center' }}>Hesabınız hazır: <strong>{done}</strong>. Bu bağlantı artık çalışmaz.</p>
            <a className="btn btn--primary" href="/admin/login">Giriş yap</a>
          </>
        ) : (
          <>
            <label className="field">Ad soyad
              <input className="inp" type="text" disabled={loading} value={form.full_name} onChange={set('full_name')} />
            </label>
            <label className="field">Kullanıcı adı
              <input className="inp" type="text" disabled={loading} autoComplete="username" autoCapitalize="none" spellCheck={false} required value={form.username} onChange={set('username')} />
            </label>
            <label className="field">Şifre
              <input className="inp" type="password" disabled={loading} autoComplete="new-password" required value={form.password} onChange={set('password')} />
            </label>
            <label className="field">Şifre (tekrar)
              <input className="inp" type="password" disabled={loading} autoComplete="new-password" required value={form.password2} onChange={set('password2')} />
            </label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button type="submit" className={loading ? 'btn btn--primary is-loading' : 'btn btn--primary'} disabled={loading}>
              {loading ? 'Oluşturuluyor…' : 'Hesabı oluştur'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
