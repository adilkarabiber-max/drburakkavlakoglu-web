'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const LANGS = [['tr', 'Türkçe'], ['en', 'İngilizce'], ['de', 'Almanca'], ['sq', 'Arnavutça'], ['fr', 'Fransızca'], ['ru', 'Rusça'], ['ar', 'Arapça']];
const MAX = 12;
const rid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Grabs a frame (~1 s in) from the chosen video file as a WebP cover image
function poster(file) {
  return new Promise((ok) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    const done = (b) => { URL.revokeObjectURL(url); ok(b); };
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
    v.onseeked = () => {
      const scale = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(v.videoWidth * scale);
      c.height = Math.round(v.videoHeight * scale);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => done(b), 'image/webp', 0.8);
    };
    v.onerror = () => done(null);
    setTimeout(() => done(null), 15000);
    v.src = url;
  });
}

export default function PatientVideosEditor({ initial, save, allowRemove = true }) {
  const [items, setItems] = useState(initial || []);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [dirty, setDirty] = useState(false);
  const sb = () => createClient();
  const change = (fn) => { fn(); setDirty(true); setMsg(null); };
  const set = (k, patch) => change(() => setItems((a) => a.map((x, j) => (j === k ? { ...x, ...patch } : x))));

  const add = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^video\/(mp4|webm|quicktime)$/.test(f.type)) return setMsg({ bad: true, t: 'Lütfen MP4 veya WebM video seçin.' });
    if (f.type === 'video/quicktime') return setMsg({ bad: true, t: 'iPhone .mov videosu yüklenemiyor. Lütfen MP4 olarak dışa aktarın ya da WhatsApp üzerinden gönderilmiş halini kullanın.' });
    if (f.size > 50 * 1024 * 1024) return setMsg({ bad: true, t: 'Video en fazla 50 MB olabilir. Daha kısa ya da sıkıştırılmış bir sürüm deneyin.' });
    setBusy('Video yükleniyor…');
    try {
      const id = rid();
      const ext = f.type === 'video/webm' ? 'webm' : 'mp4';
      const { error } = await sb().storage.from('site-media').upload(`videos/${id}.${ext}`, f, { contentType: f.type });
      if (error) throw error;
      let posterUrl = null;
      const p = await poster(f);
      if (p) {
        const { error: pe } = await sb().storage.from('site-media').upload(`videos/${id}.webp`, p, { contentType: 'image/webp' });
        if (!pe) posterUrl = sb().storage.from('site-media').getPublicUrl(`videos/${id}.webp`).data.publicUrl;
      }
      const url = sb().storage.from('site-media').getPublicUrl(`videos/${id}.${ext}`).data.publicUrl;
      change(() => setItems((a) => [...a, { url, poster: posterUrl, title: '', locales: ['tr', 'en', 'de'] }]));
      setMsg({ t: 'Video yüklendi. Dilleri seçip Kaydet’e basın.' });
    } catch {
      setMsg({ bad: true, t: 'Video yüklenemedi. Lütfen tekrar deneyin.' });
    }
    setBusy('');
  };

  const move = (k, d) => change(() => setItems((s) => {
    const n = [...s];
    const j = k + d;
    if (j < 0 || j >= n.length) return s;
    [n[k], n[j]] = [n[j], n[k]];
    return n;
  }));

  const onSave = async () => {
    setBusy('Kaydediliyor…');
    const r = await save({ items });
    setBusy('');
    if (r?.ok) { setDirty(false); setMsg({ t: 'Kaydedildi. Ana sayfada en geç 1 dakika içinde görünür.' }); }
    else setMsg({ bad: true, t: r?.error || 'Kaydedilemedi.' });
  };

  return (
    <section className="card" id="hasta-videolari">
      <div className="card-head">
        <h2 className="h2">Hasta videoları ({items.length}/{MAX})</h2>
        <label className={`btn btn--primary${items.length >= MAX || busy ? ' is-disabled' : ''}`}>
          Video ekle
          <input type="file" accept="video/mp4,video/webm" hidden onChange={add} disabled={items.length >= MAX || !!busy} />
        </label>
      </div>
      <p className="hint">Ana sayfadaki “Hasta yorumları” bölümünde gösterilir. Dikey (telefonla çekilmiş) videolar en iyi sonucu verir; en fazla 50 MB. Kapak görseli videodan otomatik alınır. Her video için hangi dil sayfasında görüneceğini seçin. Yalnızca hastanın yayın için yazılı onay verdiği videoları ekleyin.</p>
      {msg ? <p className={msg.bad ? 'form-error' : 'note-ok'} role="status">{msg.t}</p> : null}
      {items.length ? (
        <ul className="pv-list">
          {items.map((v, k) => (
            <li key={v.url} className="pv-row">
              <video src={v.url} poster={v.poster || undefined} controls preload="none" playsInline />
              <div className="pv-fields">
                <label className="field">Başlık (isteğe bağlı)
                  <input className="inp" value={v.title || ''} maxLength={80} placeholder="Örn. Tüp mide · Almanya" onChange={(e) => set(k, { title: e.target.value })} />
                </label>
                <fieldset className="pv-langs">
                  <legend className="hint">Gösterileceği diller</legend>
                  {LANGS.map(([l, name]) => (
                    <label key={l} className="check">
                      <input type="checkbox" checked={(v.locales || []).includes(l)} onChange={(e) => set(k, { locales: e.target.checked ? [...new Set([...(v.locales || []), l])] : (v.locales || []).filter((x) => x !== l) })} /> {name}
                    </label>
                  ))}
                </fieldset>
                {!(v.locales || []).length ? <span className="hint">Hiçbir dil seçilmedi: video sitede gösterilmez.</span> : null}
                <span className="hs-acts">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, -1)} disabled={k === 0} aria-label="Sola taşı">↑</button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, 1)} disabled={k === items.length - 1} aria-label="Sağa taşı">↓</button>
                  {allowRemove ? <button type="button" className="btn btn--sm btn--danger" onClick={() => change(() => setItems((a) => a.filter((_, j) => j !== k)))}>Kaldır</button> : null}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="empty">Henüz video yok.</p>}
      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onSave} disabled={!dirty || !!busy}>{busy || 'Kaydet'}</button>
        {dirty && !busy ? <span className="hint">Kaydedilmemiş değişiklikler var.</span> : null}
      </div>
    </section>
  );
}
