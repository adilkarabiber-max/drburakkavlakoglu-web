'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from './Consent';

const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'gbraid', 'wbraid', 'dclid', 'msclkid', 'fbclid', 'ttclid', 'li_fat_id', 'twclid'];
let landing = null;

// Where this visit came from (landing URL + external referrer), kept in memory only (no cookies / storage)
export function attribution() {
  if (landing || typeof window === 'undefined') return landing || {};
  const q = new URLSearchParams(window.location.search);
  const a = {};
  ATTR_KEYS.forEach((k) => {
    const v = q.get(k);
    if (v) a[k] = k.startsWith('utm_') ? v.slice(0, 150) : '1';
  });
  try {
    const r = document.referrer ? new URL(document.referrer).hostname : '';
    if (r && r !== window.location.hostname) a.ref = r;
  } catch {}
  a.landing_path = window.location.pathname;
  landing = a;
  return a;
}

// Counts site actions for the admin overview (first-party, no cookies, no personal data).
export function sendEvent(type, label) {
  try {
    const parts = window.location.pathname.split('/');
    const data = { type, label: label || null, path: window.location.pathname, locale: parts[1] };
    if (type === 'page_view' && !sendEvent.entrySent) {
      sendEvent.entrySent = true;
      const a = attribution();
      data.entry = true;
      data.attr = a;
      if (a.ref) data.ref = a.ref;
    }
    const body = JSON.stringify(data);
    if (navigator.sendBeacon) navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
    else fetch('/api/events', { method: 'POST', body, keepalive: true });
  } catch {}
}

export default function SiteEvents() {
  const pathname = usePathname();

  useEffect(() => {
    sendEvent('page_view');
  }, [pathname]);

  // Presence heartbeat for the "live visitors" panel (only while the tab is visible)
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') sendEvent('ping');
    }, 45000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const started = new WeakSet();
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const where = a.dataset.ev || (a.closest('footer') ? 'footer' : a.closest('header') ? 'header' : 'page');
      if (/wa\.me|whatsapp\.com/.test(href) || a.dataset.ev === 'whatsapp' || a.classList.contains('wa-fab') || a.classList.contains('social-btn--whatsapp')) {
        const w2 = a.classList.contains('wa-fab') ? 'float' : where;
        sendEvent('whatsapp_click', w2);
        trackEvent('whatsapp_click', { click_location: w2 });
      } else if (href.startsWith('tel:')) { sendEvent('phone_click', where); trackEvent('phone_click', { click_location: where }); }
      else if (href.startsWith('mailto:')) { sendEvent('email_click', where); trackEvent('email_click', { click_location: where }); }
      else if (/\/(anfrage|basvuru|enquiry)(\/|$)/.test(href)) { sendEvent('cta_click', where); trackEvent('cta_click', { click_location: where }); }
    };
    const onFocus = (e) => {
      const f = e.target.closest && e.target.closest('form');
      if (!f || started.has(f) || !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
      started.add(f);
      sendEvent('form_start', f.dataset.ev || 'form');
      trackEvent('lead_form_start', { form_id: f.dataset.ev || 'form' });
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('focusin', onFocus, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('focusin', onFocus, true);
    };
  }, []);

  return null;
}
