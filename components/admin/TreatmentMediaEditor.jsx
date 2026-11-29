'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 2400 / bmp.width, 1600 / bmp.height);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/webp', 0.82));
}

export default function TreatmentMediaEditor({ initial, labels, save, allowRemove = true }) {
  const [map, setMap] = useState(initial || {});
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);

  const persist = async (next) => {
    setBusy('Kaydediliyor…');
    const r = await save(next);
    setBusy('');
    if (r?.ok) { setMap(next); setMsg({ t: 'Kaydedildi. Sitede en geç 1 dakika içinde görünür.' }); }
    else setMsg({ bad: true, t: r?.error || 'Kaydedilemedi.' });
  };

  const upload = async (k, e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !/^image\/(jpeg|png|webp)$/.test(f.type)) return;
    setBusy('Yükleniyor…');
    setMsg(null);
    try {
      const sb = createClient();
      const path = `hero/${k}-${Date.now().toString(36)}.webp`;
      const { error } = await sb.storage.from('site-media').upload(path, await shrink(f), { contentType: 'image/webp' });
      if (error) throw error;
      await persist({ ...map, [k]: sb.storage.from('site-media').getPublicUrl(path).data.publicUrl });
    } catch {
      setBusy('');
      setMsg({ bad: true, t: 'Fotoğraf yüklenemedi. Lütfen tekrar deneyin.' });
    }
  };

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="h2">Tedavi sayfası görselleri</h2>
        {busy ? <span className="hint">{busy}</span> : null}
      </div>
      <p className="hint">Her tedavi sayfasının üst kısmında, formun arkasında yavaşça yakınlaşan görsel. Yatay ve yüksek çözünürlüklü fotoğraflar önerilir. Almanya sitesi için önce/sonra ya da estetik sonuç gösteren görseller kullanmayın.</p>
      {msg ? <p className={msg.bad ? 'form-error' : 'note-ok'} role="status">{msg.t}</p> : null}
      <ul className="tm-grid">
        {Object.entries(labels).map(([k, label]) => (
          <li key={k} className="tm-item">
            <div className="tm-img">{map[k] ? <img src={map[k]} alt="" /> : <span>Görsel yok</span>}</div>
            <strong>{label}</strong>
            <span className="tm-acts">
              <label className={`btn btn--ghost btn--sm${busy ? ' is-disabled' : ''}`}>
                {map[k] ? 'Değiştir' : 'Ekle'}
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(k, e)} disabled={!!busy} />
              </label>
              {map[k] && allowRemove ? <button type="button" className="btn btn--sm btn--danger" disabled={!!busy} onClick={() => { const n = { ...map }; delete n[k]; persist(n); }}>Kaldır</button> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
