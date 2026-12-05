'use client';

import { useEffect, useState } from 'react';

// Photo slideshow that feels like video: slow cross-fades plus a gentle zoom/pan on each photo (Ken Burns).
// Motion is CSS-only; JS only advances the active index. Reduced motion → first photo, still.
const HOLD = 6500;
const MOVES = ['kb-a', 'kb-b', 'kb-c', 'kb-d'];

export default function HeroSlides({ slides }) {
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const n = slides.length;

  useEffect(() => {
    setReady(true);
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let t = setInterval(() => setI((x) => (x + 1) % n), HOLD);
    const vis = () => {
      clearInterval(t);
      if (!document.hidden) t = setInterval(() => setI((x) => (x + 1) % n), HOLD);
    };
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [n]);

  return (
    <div className={n === 1 ? 'hs hs--single' : 'hs'} style={{ '--hs-hold': `${HOLD + 1800}ms` }}>
      {slides.map((s, k) => {
        // Only the first photo loads with the page; the rest load once JS runs (keeps first paint fast).
        if (k > 0 && !ready) return null;
        const on = k === i;
        const was = k === (i - 1 + n) % n;
        return (
          <div key={s.url} className={`hs-slide${on ? ' on' : ''}${was && n > 1 ? ' was' : ''}`}>
            <img
              src={s.url}
              alt=""
              className={MOVES[k % MOVES.length]}
              style={{ '--fp': s.focus || 'center', '--fpm': s.focusM || s.focus || 'center' }}
              loading={k === 0 ? 'eager' : 'lazy'}
              fetchPriority={k === 0 ? 'high' : 'low'}
              decoding="async"
            />
          </div>
        );
      })}
    </div>
  );
}
