'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { loginEmail } from '@/lib/roles';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createClient();
    const u = username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(u)) {
      setLoading(false);
      setError('Kullanıcı adınızı girin (e-posta değil).');
      return;
    }
    const { error: err } = await supabase.auth.signInWithPassword({ email: loginEmail(u), password });
    if (err) {
      setLoading(false);
      setError('Kullanıcı adı veya şifre hatalı.');
      return;
    }
    // First sign-in of a new account (from the e-mail confirmation link) or no device registered yet → notification setup
    const first = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('ilk') === '1';
    let target = '/admin';
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { count } = await supabase.from('push_subscriptions').select('id', { count: 'exact', head: true }).eq('user_id', user.id);
      if (first || !count) target = '/admin/bildirimler?kurulum=1';
    } catch {}
    // keep the spinner until the panel has loaded (this page unmounts on navigation)
    router.replace(target);
    router.refresh();
  }

  return (
    <div className="login">
      <div className="login-bg" aria-hidden="true" />
      <form className="card login-card" onSubmit={onSubmit} aria-busy={loading}>
        <img className="login-logo" src="/logo-esviora-200.png" alt="Esviora Health Travel" width="172" height="48" />
        <p className="eyebrow" style={{ textAlign: 'center', margin: 0 }}>Yönetim Paneli</p>
        <h1 className="h1">Giriş yap</h1>
        <label className="field">
          Kullanıcı adı
          <input className="inp" type="text" disabled={loading} autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="field">
          Şifre
          <input className="inp" type="password" disabled={loading} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className={loading ? 'btn btn--primary is-loading' : 'btn btn--primary'} disabled={loading}>
          {loading ? <span className="login-spin" aria-hidden="true" /> : null}
          {loading ? 'Giriş yapılıyor…' : 'Giriş yap'}
        </button>
        <p className="sr-only" role="status" aria-live="polite">{loading ? 'Giriş yapılıyor, lütfen bekleyin.' : ''}</p>
      </form>
    </div>
  );
}
