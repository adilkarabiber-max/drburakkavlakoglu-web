'use client';

import { useEffect, useRef, useState } from 'react';

// Horizontal video row with previous / next arrows.
export default function VideoRow({ children, label, prev = '←', next = '→' }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { update(); }, []);
  const go = (d) => {
    const el = ref.current;
    if (!el) return;
    const li = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = li && li.offsetWidth >= el.clientWidth * 0.9 ? li.offsetWidth + gap : Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({ left: d * step, behavior: 'smooth' });
  };
  return (
    <div className="vrow">
      <ul className="yt-row yt-row--one" ref={ref} onScroll={update} aria-label={label}>{children}</ul>
      <button type="button" className="vrow-arrow vrow-arrow--prev" onClick={() => go(-1)} hidden={edge.start} aria-label={prev}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="vrow-arrow vrow-arrow--next" onClick={() => go(1)} hidden={edge.end} aria-label={next}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}
