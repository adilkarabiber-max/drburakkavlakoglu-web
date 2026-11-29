'use client';

import { useState } from 'react';

const P = {
  organic_search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  paid_search: <><path d="M4 10v4a1 1 0 001 1h2l5 4V5L7 9H5a1 1 0 00-1 1z" /><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" /></>,
  organic_social: <><path d="M20 15a2 2 0 01-2 2H8l-4 4V6a2 2 0 012-2h12a2 2 0 012 2z" /><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" /></>,
  paid_social: <><path d="M20 15a2 2 0 01-2 2H8l-4 4V6a2 2 0 012-2h12a2 2 0 012 2z" /><path d="M12 7.5v6M10 9.2c0-1 4-1 4 .2 0 1.6-4 .7-4 2.3 0 1.2 4 1.2 4 .2" /></>,
  ai: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></>,
  email: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7l8 6 8-6" /></>,
  display: <><rect x="3.5" y="4.5" width="17" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" /><path d="M7.5 13l3-3.5 2.5 2.5 1.5-1.5 2 2.5" /></>,
  referral: <><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></>,
  other_campaign: <><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></>,
  direct: <><path d="M5 3l14 7-6 2-2 6z" /></>,
  mobile: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  tablet: <><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  desktop: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8.5 20h7M12 16v4" /></>,
};

export function Glyph({ k, size = 16, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      {P[k] || P.referral}
    </svg>
  );
}

// short source names → a domain that has a favicon
const DOMAIN = {
  google: 'google.com', bing: 'bing.com', yahoo: 'yahoo.com', yandex: 'yandex.com', duckduckgo: 'duckduckgo.com', ecosia: 'ecosia.org',
  facebook: 'facebook.com', fb: 'facebook.com', meta: 'facebook.com', instagram: 'instagram.com', ig: 'instagram.com', tiktok: 'tiktok.com',
  youtube: 'youtube.com', linkedin: 'linkedin.com', x: 'x.com', twitter: 'x.com', pinterest: 'pinterest.com', reddit: 'reddit.com',
  whatsapp: 'whatsapp.com', telegram: 'telegram.org', chatgpt: 'chatgpt.com', openai: 'chatgpt.com', perplexity: 'perplexity.ai',
  gemini: 'gemini.google.com', copilot: 'copilot.microsoft.com', claude: 'claude.ai',
};
export function domainOf(source) {
  const s = String(source || '').toLowerCase().split(/[\s/·]/)[0].replace(/^www\./, '');
  if (!s || s === 'direct' || s === 'doğrudan') return null;
  if (DOMAIN[s]) return DOMAIN[s];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) ? s : null;
}

// Site favicon (falls back to a letter badge)
export function SiteIcon({ source, size = 18 }) {
  const [bad, setBad] = useState(false);
  const d = domainOf(source);
  if (!d) return <span className="src-ic src-ic--glyph" style={{ width: size, height: size }}><Glyph k="direct" size={size - 6} /></span>;
  if (bad) return <span className="src-ic src-ic--letter" style={{ width: size, height: size, fontSize: size * 0.55 }}>{d[0].toUpperCase()}</span>;
  return <img className="src-ic" src={`https://icons.duckduckgo.com/ip3/${d}.ico`} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}
