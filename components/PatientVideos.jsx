'use client';

import { useRef } from 'react';

// Patient testimonial videos: tap to play with sound; starting one pauses the others.
export default function PatientVideos({ items, label, title }) {
  const box = useRef(null);
  const onPlay = (e) => {
    box.current?.querySelectorAll('video').forEach((v) => { if (v !== e.currentTarget) v.pause(); });
  };
  return (
    <div className="pvid" ref={box}>
      <h3 className="sr-only">{title}</h3>
      <ul className="pvid-list">
        {items.map((v, i) => (
          <li key={v.url} className="pvid-item">
            <video
              src={v.url}
              poster={v.poster || undefined}
              controls
              playsInline
              preload="none"
              controlsList="nodownload"
              onPlay={onPlay}
              aria-label={v.title || `${label} ${i + 1}`}
            />
            {v.title ? <span className="pvid-cap">{v.title}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
