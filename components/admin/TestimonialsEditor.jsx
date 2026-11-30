'use client';

import { useState } from 'react';

const LANGS = [['tr', 'Türkçe'], ['en', 'İngilizce'], ['de', 'Almanca'], ['sq', 'Arnavutça'], ['fr', 'Fransızca'], ['ru', 'Rusça'], ['ar', 'Arapça']];
const MAX = 200;
const blank = () => ({ source: 'google', name: '', country: '', rating: 5, date: '', text: '', locales: ['tr', 'en', 'de'] });

export default function TestimonialsEditor({ initial, save }) {
  const [items, setItems] = useState(initial || []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const change = (fn) => { fn(); setMsg(null); };
  const set = (k, patch) => change(() => setItems((a) => a.map((x, j) => (j === k ? { ...x, ...patch } : x))));
  const move = (k, d) => change(() => setItems((s) => {
    const n = [...s];
    const j = k + d;
    if (j < 0 || j >= n.length) return s;
    [n[k], n[j]] = [n[j], n[k]];
    return n;
  }));

  const onSave = async () => {
    setBusy(true);
    const r = await save({ items });
    setBusy(false);
    if (r?.ok) setMsg({ t: 'Kaydedildi. Sitede en geç 1 dakika içinde görünür.' });
    else setMsg({ bad: true, t: r?.error || 'Kaydedilemedi.' });
  };

  return (
    <section className="card" id="hasta-yorumlari">
      <div className="card-head">
        <h2 className="h2">Hasta yorumları ({items.length}/{MAX})</h2>
        <button type="button" className="btn btn--primary" disabled={items.length >= MAX} onClick={() => change(() => setItems((a) => [...a, blank()]))}>Yorum ekle</button>
      </div>
      <p className="hint">Google veya Trustpilot’taki gerçek bir yorumu metniyle birlikte buraya yapıştırın. Ana sayfada ve tedavi sayfalarında kayan kartlar olarak, kaynağına bağlantıyla gösterilir. Yorum değiştirilmemeli; yalnızca kısaltılabilir.</p>
      {msg ? <p className={msg.bad ? 'form-error' : 'note-ok'} role="status">{msg.t}</p> : null}
      {items.length ? (
        <ul className="pv-list">
          {items.map((r, k) => (
            <li key={k} className="pv-row" style={{ display: 'block' }}>
              <div className="pv-fields">
                <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <label className="field">Kaynak
                    <select className="inp" value={r.source} onChange={(e) => set(k, { source: e.target.value })}>
                      <option value="google">Google</option>
                      <option value="trustpilot">Trustpilot</option>
                    </select>
                  </label>
                  <label className="field">Ad (ör. Ayşe K.)
                    <input className="inp" value={r.name} maxLength={60} onChange={(e) => set(k, { name: e.target.value })} />
                  </label>
                  <label className="field">Ülke (isteğe bağlı)
                    <input className="inp" value={r.country || ''} maxLength={40} onChange={(e) => set(k, { country: e.target.value })} />
                  </label>
                  <label className="field">Puan
                    <select className="inp" value={r.rating} onChange={(e) => set(k, { rating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} yıldız</option>)}
                    </select>
                  </label>
                  <label className="field">Tarih (ay)
                    <input className="inp" type="month" value={r.date || ''} onChange={(e) => set(k, { date: e.target.value })} />
                  </label>
                </span>
                <label className="field">Yorum metni
                  <textarea className="inp" rows={4} value={r.text} maxLength={900} onChange={(e) => set(k, { text: e.target.value })} />
                </label>
                <fieldset className="pv-langs">
                  <legend className="hint">Gösterileceği diller</legend>
                  {LANGS.map(([l, name]) => (
                    <label key={l} className="check">
                      <input type="checkbox" checked={(r.locales || []).includes(l)} onChange={(e) => set(k, { locales: e.target.checked ? [...new Set([...(r.locales || []), l])] : (r.locales || []).filter((x) => x !== l) })} /> {name}
                    </label>
                  ))}
                </fieldset>
                <span className="hs-acts">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, -1)} disabled={k === 0} aria-label="Yukarı taşı">↑</button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, 1)} disabled={k === items.length - 1} aria-label="Aşağı taşı">↓</button>
                  <button type="button" className="btn btn--sm btn--danger" onClick={() => change(() => setItems((a) => a.filter((_, j) => j !== k)))}>Kaldır</button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="hint">Henüz yorum yok.</p>}
      <div style={{ marginTop: 14 }}>
        <button type="button" className="btn btn--primary" onClick={onSave} disabled={busy}>{busy ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </div>
    </section>
  );
}
