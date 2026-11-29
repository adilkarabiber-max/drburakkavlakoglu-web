'use client';

import { useState } from 'react';

// Drag / keyboard comparison of two photos. The range input does the work, so it is accessible by default.
export default function BeforeAfterSlider({ before, after, labels, alt }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="bas" style={{ '--pos': `${pos}%` }}>
      <img className="bas-img" src={after} alt={`${alt} – ${labels.after}`} loading="lazy" />
      <div className="bas-before" aria-hidden="true">
        <img className="bas-img" src={before} alt="" loading="lazy" />
      </div>
      <span className="bas-tag bas-tag--l">{labels.before}</span>
      <span className="bas-tag bas-tag--r">{labels.after}</span>
      <span className="bas-handle" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
      </span>
      <input className="bas-range" type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label={labels.slider} />
    </div>
  );
}
