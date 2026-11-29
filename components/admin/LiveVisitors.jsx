'use client';

import { useEffect, useState } from 'react';
import Flag from '@/components/Flag';
import LiveGlobe from '@/components/admin/LiveGlobe';
import { Glyph } from '@/components/admin/SourceIcon';
import { liveVisitors } from '@/app/admin/live';

const DEV = { mobile: 'Mobil', tablet: 'Tablet', desktop: 'Masaüstü' };
const cname = (c) => {
  if (!c) return 'Bilinmiyor';
  try {
    return new Intl.DisplayNames(['tr'], { type: 'region' }).of(c) || c;
  } catch {
    return c;
  }
};
const ago = (iso) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'şimdi';
  return `${Math.round(s / 60)} dk önce`;
};

export default function LiveVisitors({ initial }) {
  const [rows, setRows] = useState(initial || []);
  const [, tick] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const r = await liveVisitors();
        if (alive) setRows(r);
      } catch {}
    };
    const t = setInterval(load, 15000);
    const t2 = setInterval(() => tick((x) => x + 1), 30000);
    return () => { alive = false; clearInterval(t); clearInterval(t2); };
  }, []);

  const byCountry = {};
  rows.forEach((r) => { const k = r.country || '—'; byCountry[k] = (byCountry[k] || 0) + 1; });
  const countries = Object.entries(byCountry).sort((a, b) => b[1] - a[1]);

  return (
    <section className="card live">
      <div className="card-head">
        <h2 className="h2"><span className={`live-dot${rows.length ? ' on' : ''}`} aria-hidden="true" />Şu an sitede</h2>
        <small className="muted">Son 3 dakika · 15 sn’de bir yenilenir</small>
      </div>
      <div className="live-grid">
        <LiveGlobe rows={rows} />
        <div className="live-side">
          <div className="live-big">
            <strong>{rows.length}</strong>
            <span>aktif ziyaretçi</span>
          </div>
          {countries.length ? (
            <ul className="live-countries">
              {countries.slice(0, 5).map(([c, n]) => (
                <li key={c}>{c !== '—' ? <Flag code={c} width={20} /> : null}<span>{cname(c === '—' ? '' : c)}</span><b>{n}</b></li>
              ))}
            </ul>
          ) : null}
          <div className="live-list">
            {rows.length ? (
              <ul>
                {rows.slice(0, 8).map((r) => (
                  <li key={r.visitor + r.last_seen}>
                    {r.country ? <Flag code={r.country} width={22} /> : <span className="live-noflag" />}
                    <span className="live-who">
                      <strong>{[r.city, cname(r.country)].filter(Boolean).join(', ')}</strong>
                      <small title={r.path}>{r.path || '—'}</small>
                    </span>
                    <span className="live-meta"><small className="live-dev">{r.device ? <Glyph k={r.device} size={13} /> : null}{DEV[r.device] || ''}</small><small>{ago(r.last_seen)}</small></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty" style={{ margin: 0 }}>Şu anda sitede ziyaretçi yok.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
