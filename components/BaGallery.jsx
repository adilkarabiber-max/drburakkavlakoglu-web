'use client';

import { useRef, useState, useEffect } from 'react';

// Before/after photo strip: scroll-snap row with arrows, tap to enlarge.
export default function BaGallery({ items, alt, prev, next, close }) {
  const row = useRef(null);
  const [open, setOpen] = useState(-1);
  const go = (dir) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 16 : 300;
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: (rtl ? -dir : dir) * step, behavior: 'smooth' });
  };
  useEffect(() => {
    if (open < 0) return undefined;
    const k = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, items.length]);
  return (
    <div className="bag">
      <ul className="bag-row" ref={row}>
        {items.map((src, i) => (
          <li key={src}>
            <button type="button" className="bag-item" onClick={() => setOpen(i)} aria-label={`${alt} ${i + 1}`}>
              <img src={src} alt={`${alt} ${i + 1}`} loading="lazy" width="900" height="1125" />
            </button>
          </li>
        ))}
      </ul>
      <div className="bag-nav">
        <button type="button" className="bag-arrow" onClick={() => go(-1)} aria-label={prev}>‹</button>
        <button type="button" className="bag-arrow" onClick={() => go(1)} aria-label={next}>›</button>
      </div>
      {open >= 0 ? (
        <div className="bag-lb" role="dialog" aria-modal="true" onClick={() => setOpen(-1)}>
          <img src={items[open]} alt={`${alt} ${open + 1}`} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="bag-lb-x" onClick={() => setOpen(-1)} aria-label={close}>×</button>
          <button type="button" className="bag-lb-p" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i - 1 + items.length) % items.length); }} aria-label={prev}>‹</button>
          <button type="button" className="bag-lb-n" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % items.length); }} aria-label={next}>›</button>
        </div>
      ) : null}
    </div>
  );
}
