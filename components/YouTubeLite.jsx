'use client';

import { useState } from 'react';

const YT_LOGO = (
  <svg width="30" height="21" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000" /><path d="M11 5.5v9l7.8-4.5z" fill="#fff" /></svg>
);

// Click-to-load YouTube player (youtube-nocookie): nothing loads from YouTube until the visitor presses play.
export default function YouTubeLite({ id, title, caption, short = false, playLabel = 'Play' }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`ytl${short ? ' ytl--short' : ''}`}>
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button type="button" className="ytl-btn" onClick={() => setOn(true)} aria-label={`${playLabel}: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/${short ? 'oar2' : 'hqdefault'}.jpg`} onError={(e) => { if (!e.currentTarget.dataset.f) { e.currentTarget.dataset.f = 1; e.currentTarget.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; } }} alt="" loading="lazy" />
          <span className="ytl-logo">{YT_LOGO}</span>
          <span className="ytl-play" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          </span>
          {caption ? <span className="ytl-cap">{caption}</span> : null}
        </button>
      )}
    </div>
  );
}
