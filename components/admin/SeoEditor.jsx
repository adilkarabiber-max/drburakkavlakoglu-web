'use client';

import { useState } from 'react';
import { titleCheck, descCheck } from '@/lib/seo-check';

// Title/description editor with live Google snippet preview
export default function SeoEditor({ action, path, url, defaults, initial }) {
  const [title, setTitle] = useState(initial.title);
  const [desc, setDesc] = useState(initial.description);
  const shownTitle = title || defaults.title;
  const shownDesc = desc || defaults.description;
  const tc = titleCheck(shownTitle);
  const dc = descCheck(shownDesc);
  const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

  return (
    <div className="two">
      <form action={action} className="card">
        <input type="hidden" name="path" value={path} />
        <label className="field">
          Başlık (title)
          <input className="inp" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={defaults.title} />
          <span className={`len len--${tc.tone}`}>{tc.n} karakter · {tc.text}</span>
        </label>
        <label className="field">
          Açıklama (meta description)
          <textarea className="inp" name="description" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={320} placeholder={defaults.description} />
          <span className={`len len--${dc.tone}`}>{dc.n} karakter · {dc.text}</span>
        </label>
        <label className="check" style={{ alignItems: 'flex-start' }}>
          <input type="checkbox" name="noindex" defaultChecked={initial.noindex} />
          <span>Bu sayfayı Google’da gösterme (noindex)</span>
        </label>
        <div className="actions">
          <button className="btn btn--primary" type="submit">Kaydet</button>
          {initial.title || initial.description || initial.noindex ? (
            <button className="btn btn--ghost" type="submit" name="reset" value="1">Standarda döndür</button>
          ) : null}
        </div>
      </form>
      <section className="card">
        <h2 className="h2">Google önizlemesi</h2>
        <div className="serp">
          <div className="serp-site"><img src="/icon-64.png" alt="" width="26" height="26" /><span><strong>Prof. Dr. Burak Kavlakoğlu</strong><small>{url.replace(/^https?:\/\//, '')}</small></span></div>
          <div className="serp-title">{cut(shownTitle, 62)}</div>
          <div className="serp-desc">{cut(shownDesc, 158)}</div>
        </div>
      </section>
    </div>
  );
}
