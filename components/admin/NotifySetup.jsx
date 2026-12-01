'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { env, deviceName, subscribe, currentSubscription, FN_URL } from '@/lib/push-client';
import { savePushSub, removePushSub, setPushPref } from '@/app/admin/bildirimler/actions';
import { createClient } from '@/lib/supabase/client';

const Share = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline-ic"><path d="M12 15V3M8 7l4-4 4 4" /><path d="M6 11H5a2 2 0 00-2 2v6a2 2 0 002 2h14a2 2 0 002-2v-6a2 2 0 00-2-2h-1" /></svg>
);
const Plus = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true" className="inline-ic"><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>
);

export default function NotifySetup({ devices, onboarding = false }) {
  const router = useRouter();
  const [e, setE] = useState({ ready: false });
  const [here, setHere] = useState(null); // endpoint of this browser's subscription
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [install, setInstall] = useState(null);

  useEffect(() => {
    setE(env());
    currentSubscription().then((s) => setHere(s ? s.endpoint : null)).catch(() => {});
    const onPrompt = (ev) => { ev.preventDefault(); setInstall(ev); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const registered = !!here && devices.some((d) => d.endpoint === here);
  const needsHomeScreen = e.ready && e.ios && !e.standalone;
  const step1Done = e.ready && (e.standalone || !e.ios);

  const enable = async () => {
    setBusy('on');
    setMsg(null);
    try {
      const r = await subscribe();
      if (!r.ok) {
        setMsg({ tone: 'err', text: r.reason === 'denied' ? 'Bildirim izni reddedildi. Tarayıcı / telefon ayarlarından bu site için bildirimlere izin verin.' : 'Bildirim izni verilmedi.' });
      } else {
        const s = await savePushSub(r.sub, deviceName());
        if (!s.ok) throw new Error(s.error || 'save');
        setHere(r.sub.endpoint);
        setMsg({ tone: 'ok', text: 'Bildirimler bu cihazda açıldı.' });
        router.refresh();
      }
    } catch {
      setMsg({ tone: 'err', text: 'Bildirimler açılamadı. Sayfayı yenileyip tekrar deneyin.' });
    }
    setBusy('');
  };

  const test = async () => {
    setBusy('test');
    setMsg(null);
    try {
      const { data } = await createClient().auth.getSession();
      const res = await fetch(FN_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` }, body: JSON.stringify({ type: 'test', endpoint: here }) });
      const j = await res.json();
      setMsg(j.sent ? { tone: 'ok', text: 'Test bildirimi gönderildi. Birkaç saniye içinde gelmeli.' } : { tone: 'err', text: 'Bildirim gönderilemedi. Bildirimleri kapatıp yeniden açmayı deneyin.' });
      router.refresh();
    } catch {
      setMsg({ tone: 'err', text: 'Bildirim gönderilemedi.' });
    }
    setBusy('');
  };

  const doInstall = async () => {
    if (!install) return;
    install.prompt();
    await install.userChoice.catch(() => {});
    setInstall(null);
    setE(env());
  };

  return (
    <div className="stack">
      {onboarding ? (
        <p className="note-ok" role="status">Hesabınız oluşturuldu. Yeni hasta taleplerini kaçırmamak için bu cihazda bildirimleri açın.</p>
      ) : null}

      <section className="card ntf-steps">
        <ol>
          <li className={step1Done ? 'done' : 'now'}>
            <span className="ntf-num">{step1Done ? '✓' : '1'}</span>
            <div>
              <strong>Ana ekrana ekle</strong>
              {!e.ready ? null : e.standalone ? (
                <p className="muted">Panel uygulama olarak açık.</p>
              ) : e.ios ? (
                <div className="ntf-ios">
                  <p>iPhone ve iPad’de bildirimler yalnızca panel ana ekrana eklendiğinde çalışır{e.safari ? '' : ' (Safari ile açın)'}:</p>
                  <ol>
                    <li>Safari’nin alt çubuğundaki <b>Paylaş</b> <Share /> düğmesine dokunun.</li>
                    <li><b>Ana Ekrana Ekle</b> <Plus /> seçeneğini seçin, sonra <b>Ekle</b>’ye dokunun.</li>
                    <li>Ana ekrandaki <b>Kavlakoğlu</b> simgesinden paneli açıp bu sayfaya dönün.</li>
                  </ol>
                </div>
              ) : install ? (
                <>
                  <p className="muted">Paneli uygulama gibi tek dokunuşla açmak için ana ekrana ekleyin.</p>
                  <button type="button" className="btn btn--ghost" onClick={doInstall}>Ana ekrana ekle</button>
                </>
              ) : (
                <p className="muted">{e.android ? 'İsterseniz tarayıcı menüsünden (⋮) “Ana ekrana ekle”yi seçin. Bildirimler için zorunlu değil.' : 'Bu cihazda zorunlu değil; bir sonraki adıma geçebilirsiniz.'}</p>
              )}
            </div>
          </li>
          <li className={registered ? 'done' : needsHomeScreen ? '' : 'now'}>
            <span className="ntf-num">{registered ? '✓' : '2'}</span>
            <div>
              <strong>Bildirimleri aç</strong>
              {!e.ready ? null : !e.supported && !needsHomeScreen ? (
                <p className="muted">Bu tarayıcı bildirimleri desteklemiyor. Chrome, Edge, Firefox veya (iPhone’da ana ekrandan) Safari kullanın.</p>
              ) : needsHomeScreen ? (
                <p className="muted">Önce 1. adımı tamamlayın.</p>
              ) : registered ? (
                <p className="muted">Bu cihazda açık. Yeni talepler ve takip hatırlatmaları gelecek.</p>
              ) : (
                <>
                  <p className="muted">{e.permission === 'denied' ? 'Bildirim izni daha önce reddedilmiş. Telefon / tarayıcı ayarlarından bu site için izin verip tekrar deneyin.' : 'Tarayıcı izin isteyecek; “İzin ver”i seçin.'}</p>
                  <button type="button" className="btn btn--gold" onClick={enable} disabled={busy === 'on'}>{busy === 'on' ? 'Açılıyor…' : 'Bildirimleri aç'}</button>
                </>
              )}
            </div>
          </li>
          <li className={registered ? 'now' : ''}>
            <span className="ntf-num">3</span>
            <div>
              <strong>Test et</strong>
              {registered ? (
                <>
                  <p className="muted">Bu cihaza örnek bir bildirim gönderin.</p>
                  <button type="button" className="btn btn--primary" onClick={test} disabled={busy === 'test'}>{busy === 'test' ? 'Gönderiliyor…' : 'Test bildirimi gönder'}</button>
                </>
              ) : (
                <p className="muted">Bildirimler açıldıktan sonra.</p>
              )}
            </div>
          </li>
        </ol>
        {msg ? <p className={msg.tone === 'ok' ? 'note-ok' : 'form-error'} role="status">{msg.text}</p> : null}
        {onboarding ? <a className="side-link" href="/admin">Panele geç →</a> : null}
      </section>

      <section className="card">
        <div className="card-head"><h2 className="h2">Cihazlarım</h2></div>
        {devices.length ? (
          <ul className="ntf-devices">
            {devices.map((d) => (
              <li key={d.id}>
                <span className="ntf-dev">
                  <strong>{d.device || 'Cihaz'}{d.endpoint === here ? <span className="chip chip--ok" style={{ marginLeft: 8 }}>Bu cihaz</span> : null}</strong>
                  <small className="muted">Eklendi {new Date(d.created_at).toLocaleDateString('tr-TR')}{d.last_used_at ? ` · son bildirim ${new Date(d.last_used_at).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</small>
                </span>
                <label className="check"><input type="checkbox" defaultChecked={d.prefs?.new_lead !== false} onChange={(ev) => setPushPref(d.id, 'new_lead', ev.target.checked)} />Yeni talepler</label>
                <label className="check"><input type="checkbox" defaultChecked={d.prefs?.due !== false} onChange={(ev) => setPushPref(d.id, 'due', ev.target.checked)} />Takip hatırlatmaları</label>
                <label className="check"><input type="checkbox" defaultChecked={d.prefs?.articles !== false} onChange={(ev) => setPushPref(d.id, 'articles', ev.target.checked)} />Onay bekleyen makaleler</label>
                <label className="check"><input type="checkbox" defaultChecked={d.prefs?.digest !== false} onChange={(ev) => setPushPref(d.id, 'digest', ev.target.checked)} />Günlük özet (09:00)</label>
                <button type="button" className="linkbtn" onClick={async () => { await removePushSub(d.id); router.refresh(); }}>Kaldır</button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Henüz bildirim alan cihaz yok.</p>
        )}
      </section>
    </div>
  );
}
