'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { env, currentSubscription } from '@/lib/push-client';

// Shown on the overview when this device does not receive notifications yet
export default function NotifyBanner() {
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const e = env();
    if (!e.ready) return;
    setIos(e.ios && !e.standalone);
    if (e.ios && !e.standalone) { setShow(true); return; }
    if (!e.supported) return;
    currentSubscription().then((s) => setShow(!s)).catch(() => setShow(true));
  }, []);
  if (!show) return null;
  return (
    <div className="ntf-banner" role="status">
      <span className="ntf-bell" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 003.4 0" /></svg>
      </span>
      <span><strong>Bu cihazda bildirimler kapalı.</strong> {ios ? 'Paneli ana ekrana ekleyip bildirimleri açın.' : 'Yeni talepleri anında görmek için bildirimleri açın.'}</span>
      <Link href="/admin/bildirimler" className="btn btn--gold">{ios ? 'Nasıl yapılır' : 'Bildirimleri aç'}</Link>
      <button type="button" className="linkbtn" onClick={() => setShow(false)} aria-label="Kapat">✕</button>
    </div>
  );
}
