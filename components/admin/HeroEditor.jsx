'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Select from '@/components/admin/Select';
import HeroSlides from '@/components/HeroSlides';

const FOCUS = [['center', 'Orta'], ['left', 'Sol'], ['right', 'Sağ'], ['top', 'Üst'], ['bottom', 'Alt']];
const MAX = 8;

// Large hero photos: max 2400 px wide, WebP; redrawing also strips EXIF (location etc.)
async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 2400 / bmp.width, 1600 / bmp.height);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/webp', 0.82));
}
const rid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function HeroEditor({ initial, save, allowRemove = true }) {
  const [slides, setSlides] = useState(initial.slides || []);
  const [video, setVideo] = useState(initial.video_url || null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [dirty, setDirty] = useState(false);
  const sb = () => createClient();
  const change = (fn) => { fn(); setDirty(true); setMsg(null); };

  const addPhotos = async (e) => {
    const files = [...e.target.files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)).slice(0, MAX - slides.length);
    e.target.value = '';
    if (!files.length) return;
    setBusy('Fotoğraflar yükleniyor…');
    const added = [];
    try {
      for (const f of files) {
        const blob = await shrink(f);
        const path = `hero/${rid()}.webp`;
        const { error } = await sb().storage.from('site-media').upload(path, blob, { contentType: 'image/webp' });
        if (error) throw error;
        added.push({ url: sb().storage.from('site-media').getPublicUrl(path).data.publicUrl, focus: 'center' });
      }
    } catch {
      setMsg({ bad: true, t: 'Bazı fotoğraflar yüklenemedi. Lütfen tekrar deneyin.' });
    }
    if (added.length) change(() => setSlides((s) => [...s, ...added]));
    setBusy('');
  };

  const addVideo = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^video\/(mp4|webm)$/.test(f.type)) return setMsg({ bad: true, t: 'Lütfen MP4 veya WebM video seçin.' });
    if (f.size > 50 * 1024 * 1024) return setMsg({ bad: true, t: 'Video en fazla 50 MB olabilir. Göndermeden önce bana iletirseniz küçültebilirim.' });
    setBusy('Video yükleniyor…');
    const path = `hero/${rid()}.${f.type === 'video/webm' ? 'webm' : 'mp4'}`;
    const { error } = await sb().storage.from('site-media').upload(path, f, { contentType: f.type });
    setBusy('');
    if (error) return setMsg({ bad: true, t: 'Video yüklenemedi. Lütfen tekrar deneyin.' });
    change(() => setVideo(sb().storage.from('site-media').getPublicUrl(path).data.publicUrl));
  };

  const move = (k, d) => change(() => setSlides((s) => {
    const n = [...s];
    const j = k + d;
    if (j < 0 || j >= n.length) return s;
    [n[k], n[j]] = [n[j], n[k]];
    return n;
  }));

  const onSave = async () => {
    setBusy('Kaydediliyor…');
    const r = await save({ slides, video_url: video });
    setBusy('');
    if (r?.ok) { setDirty(false); setMsg({ t: 'Kaydedildi. Sitede en geç 1 dakika içinde görünür.' }); }
    else setMsg({ bad: true, t: r?.error || 'Kaydedilemedi.' });
  };

  return (
    <div className="stack">
      {msg ? <p className={msg.bad ? 'form-error' : 'note-ok'} role="status">{msg.t}</p> : null}

      <section className="card">
        <div className="card-head">
          <h2 className="h2">Önizleme</h2>
          <span className="hint">{video ? 'Video yüklü: sitede video gösterilir' : slides.length ? `${slides.length} fotoğraf · her biri ~6,5 sn` : 'Henüz fotoğraf yok'}</span>
        </div>
        <div className="hero-prev">
          {video ? <video src={video} autoPlay muted loop playsInline /> : slides.length ? <HeroSlides key={slides.map((s) => s.url + s.focus).join()} slides={slides} /> : null}
          <div className="hero-prev-shade" />
          <span className="hero-prev-txt">Başlık ve form burada görünür</span>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2 className="h2">Fotoğraflar ({slides.length}/{MAX})</h2>
          <label className={`btn btn--primary${slides.length >= MAX || busy ? ' is-disabled' : ''}`}>
            Fotoğraf ekle
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={addPhotos} disabled={slides.length >= MAX || !!busy} />
          </label>
        </div>
        <p className="hint">Yatay, en az 1920 px genişliğinde fotoğraflar en iyi sonucu verir. 3–6 fotoğraf idealdir. Fotoğraflar yüklenirken otomatik küçültülür ve konum bilgileri silinir. Yalnızca kullanım hakkınız olan (kendi çekiminiz ya da telifsiz) fotoğrafları ekleyin.</p>
        {slides.length ? (
          <ul className="hs-list">
            {slides.map((s, k) => (
              <li key={s.url} className="hs-row">
                <img src={s.url} alt="" style={{ objectPosition: s.focus }} />
                <span className="hs-n">{k + 1}</span>
                <label className="field hs-focus">Odak noktası
                  <Select value={s.focus} onChange={(v) => change(() => setSlides((a) => a.map((x, j) => (j === k ? { ...x, focus: v } : x))))} options={FOCUS} ariaLabel="Odak noktası" small />
                </label>
                <span className="hs-acts">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, -1)} disabled={k === 0} aria-label="Yukarı taşı">↑</button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => move(k, 1)} disabled={k === slides.length - 1} aria-label="Aşağı taşı">↓</button>
                  {allowRemove ? <button type="button" className="btn btn--sm btn--danger" onClick={() => change(() => setSlides((a) => a.filter((_, j) => j !== k)))}>Kaldır</button> : null}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="empty">Fotoğraf eklediğinizde ana sayfanın üst kısmında yumuşak geçişli, video hissi veren bir slayt olarak gösterilir.</p>}
      </section>

      <section className="card">
        <div className="card-head">
          <h2 className="h2">Video (isteğe bağlı)</h2>
          {video ? (
            allowRemove ? <button type="button" className="btn btn--ghost" onClick={() => change(() => setVideo(null))}>Videoyu kaldır</button> : null
          ) : (
            <label className={`btn btn--ghost${busy ? ' is-disabled' : ''}`}>
              Video yükle
              <input type="file" accept="video/mp4,video/webm" hidden onChange={addVideo} disabled={!!busy} />
            </label>
          )}
        </div>
        <p className="hint">Video yüklenirse fotoğrafların yerine video oynar; fotoğraflardan ilki video yüklenene kadar kapak olarak görünür. Sessiz, 10–20 saniyelik ve en fazla 50 MB bir video önerilir.</p>
      </section>

      <div className="actions sticky-actions">
        <button type="button" className="btn btn--primary" onClick={onSave} disabled={!dirty || !!busy}>{busy || 'Kaydet'}</button>
        {dirty && !busy ? <span className="hint">Kaydedilmemiş değişiklikler var.</span> : null}
      </div>
    </div>
  );
}
