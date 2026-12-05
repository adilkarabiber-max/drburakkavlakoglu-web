'use client';

import { useEffect, useState } from 'react';

// Grouped photo grid with a full-screen viewer (arrow keys, Esc). Thumbnails load lazily.
export default function MediaGallery({ groups, t }) {
  const flat = groups.flatMap((g) => g.items);
  const n = flat.length;
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    if (open < 0) return undefined;
    const k = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % n);
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + n) % n);
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, n]);

  let idx = 0;
  const cur = open >= 0 ? flat[open] : null;
  return (
    <div className="media-groups">
      {groups.map((g) => (
        <section key={g.key} className="media-group" aria-labelledby={`mg-${g.key}`}>
          <h2 className="h3 media-group-h" id={`mg-${g.key}`}>{g.title} <span className="cert-n">{g.items.length}</span></h2>
          <ul className="media-grid">
            {g.items.map((x) => {
              const i = idx++;
              return (
                <li key={x.src}>
                  <button type="button" onClick={() => setOpen(i)} aria-label={x.caption}>
                    <img src={x.thumb} alt={x.caption} loading="lazy" decoding="async" />
                  </button>
                  <span className="media-cap">{x.caption}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {cur ? (
        <div className="bag-lb media-lb" role="dialog" aria-modal="true" aria-label={cur.caption} onClick={() => setOpen(-1)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={cur.src} alt={cur.caption} />
            <figcaption>{cur.caption} <span>{open + 1} / {n}</span></figcaption>
          </figure>
          <button type="button" className="bag-lb-x" onClick={() => setOpen(-1)} aria-label={t.close}>×</button>
          <button type="button" className="bag-lb-p" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i - 1 + n) % n); }} aria-label={t.prev}>‹</button>
          <button type="button" className="bag-lb-n" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % n); }} aria-label={t.next}>›</button>
        </div>
      ) : null}
    </div>
  );
}
