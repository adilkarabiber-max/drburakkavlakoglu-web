'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// Mobile top bar: opens the sidebar as a drawer; closes on navigation / Escape / backdrop.
export default function MobileNav({ newCount = 0 }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => document.body.classList.remove('nav-open'), []);
  return (
    <>
      <header className="topbar">
        <button type="button" className="topbar-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-side" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          {newCount && !open ? <span className="topbar-dot" aria-label={`${newCount} yeni talep`} /> : null}
        </button>
        <a href="/admin" className="topbar-logo" aria-label="Genel Bakış"><img src="/logo-200.png" alt="Prof. Dr. Burak Kavlakoğlu" width="129" height="29" /></a>
        <div className="topbar-end">
          <button type="button" className={`topbar-btn topbar-reload${busy ? ' is-busy' : ''}`} onClick={() => { setBusy(true); window.location.reload(); }} disabled={busy} aria-label="Sayfayı yenile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 11-2.34-5.66" /><path d="M20 4v5h-5" /></svg>
          </button>
          <a href="/admin/leads?status=new" className="topbar-new" aria-label={`${newCount} yeni talep`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 003.4 0" /></svg>
            {newCount ? <b>{newCount}</b> : null}
          </a>
        </div>
      </header>
      <button type="button" className="side-backdrop" aria-label="Menüyü kapat" tabIndex={-1} onClick={() => setOpen(false)} />
    </>
  );
}
