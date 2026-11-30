'use client';

import { useEffect, useState } from 'react';
import { sendEvent } from './SiteEvents';
import { tx, withExtra } from '@/lib/tx';

// Cookie consent (DSGVO/TTDSG, KVKK): analytics & ad tags load ONLY after "accept".
// IDs come from site_settings.tracking (validated server-side in lib/tracking.js).
const KEY = 'esv-consent-v1';
// Countries where a cookie banner is legally required (EU/EEA, UK, CH). Elsewhere tags run without a banner.
const STRICT = 'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH'.split(',');
// KVKK (Türkiye) and GDPR both require opt-in for analytics/ad cookies: the banner is shown to every visitor.
export function strictRegion() {
  return true;
}
const T = {
  de: { h: 'Cookies & Messung', p: 'Wir verwenden Google Analytics, Google Ads und Meta Pixel nur mit Ihrer Einwilligung, um unsere Website und Werbung zu verbessern. Sie können Ihre Wahl jederzeit über „Cookie-Einstellungen“ im Fußbereich ändern.', yes: 'Alle akzeptieren', no: 'Nur notwendige', more: 'Datenschutz' },
  tr: { h: 'Çerezler ve ölçüm', p: 'Google Analytics, Google Ads ve Meta Pixel’i yalnızca onayınızla, sitemizi ve reklamlarımızı geliştirmek için kullanıyoruz. Seçiminizi alt kısımdaki “Çerez ayarları” bağlantısından her zaman değiştirebilirsiniz.', yes: 'Tümünü kabul et', no: 'Sadece gerekli', more: 'Gizlilik' },
  en: { h: 'Cookies & measurement', p: 'We use Google Analytics, Google Ads and Meta Pixel only with your consent, to improve our website and advertising. You can change your choice at any time via “Cookie settings” in the footer.', yes: 'Accept all', no: 'Necessary only', more: 'Privacy' },
  es: { h: 'Cookies y medición', p: 'Utilizamos Google Analytics, Google Ads y Meta Pixel solo con su consentimiento, para mejorar nuestro sitio web y nuestra publicidad. Puede cambiar su elección en cualquier momento mediante «Configuración de cookies» en el pie de página.', yes: 'Aceptar todo', no: 'Solo necesarias', more: 'Privacidad' },
};
withExtra(T);

function addScript(src, id) {
  if (document.getElementById(id)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  s.id = id;
  document.head.appendChild(s);
}

// Google Consent Mode v2: Tag Manager sits in <head> with everything "denied";
// the visitor's choice in the banner updates it.
function setGoogleConsent(yes) {
  const w = window;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) w.gtag = function () { w.dataLayer.push(arguments); };
  const v = yes ? 'granted' : 'denied';
  w.gtag('consent', 'update', { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v });
  w.dataLayer.push({ event: yes ? 'consent_granted' : 'consent_denied' });
}

function load(t) {
  const w = window;
  if ((t.ga4 || t.gads) && !w.__esvG) {
    w.__esvG = true;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date());
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(t.ga4 || t.gads)}`, 'esv-gtag');
    if (t.ga4) w.gtag('config', t.ga4, { anonymize_ip: true });
    if (t.gads) w.gtag('config', t.gads);
  }
  if (t.gtm || t.gads_tag) setGoogleConsent(true);
  if (t.meta && w.fbq && !w.__esvF) { // head snippet loaded the pixel in "revoked" mode: grant and count this page view
    w.__esvF = true;
    w.fbq('consent', 'grant');
    w.fbq('track', 'PageView');
  }
  if (t.meta && !w.__esvF && !w.fbq) { // pixel normally already loaded by the head snippet
    w.__esvF = true;
    const f = (w.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
    if (!w._fbq) w._fbq = f;
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    addScript('https://connect.facebook.net/en_US/fbevents.js', 'esv-fbq');
    w.fbq('init', t.meta);
    w.fbq('track', 'PageView');
  }
}

// Called by the forms after a successful submission. Sends no health/treatment data.
// Standard names for Google Tag Manager / GA4. Every event goes to the dataLayer as
// { event, ...params } and, when GA4 is loaded directly, also to gtag. Consent rules apply.
const FORM_NAMES = { inquiry: 'inquiry_form', hair: 'hair_analysis', chat: 'live_chat' };
function allowed() {
  try {
    const c = localStorage.getItem(KEY);
    return !(c === 'no' || (c !== 'yes' && strictRegion()));
  } catch { return false; }
}
function pageParams() {
  return { language: document.documentElement.lang || undefined, page_path: window.location.pathname };
}
// Same id is sent to the server (Conversions API) so Meta counts the lead once
export function newEventId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}
export function adConsent() { return allowed(); }

export function trackEvent(name, params = {}) {
  try {
    if (!allowed()) return;
    const w = window;
    const t = w.__esvTracking || {};
    const p = { ...pageParams(), ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')) };
    if (w.gtag && t.ga4) w.gtag('event', name, p);
    if (t.gtm || t.gads_tag) { w.dataLayer = w.dataLayer || []; w.dataLayer.push({ event: name, ...p }); }
  } catch {}
}

export function trackLead(label, info = {}) {
  sendEvent('form_submit', label);
  const l = String(label || '');
  const formName = FORM_NAMES[l] || (l.startsWith('hero') ? 'quick_form' : l.slice(0, 40));
  trackEvent('generate_lead', { form_name: formName, lead_source: l === 'chat' ? 'chat' : 'form', treatment: info.treatment ? String(info.treatment).slice(0, 40) : undefined });
  try {
    if (!allowed()) return;
    const w = window;
    const t = w.__esvTracking || {};
    if (w.gtag && t.gads && t.gads_label) w.gtag('event', 'conversion', { send_to: `${t.gads}/${t.gads_label}` });
    if (w.fbq && t.meta) w.fbq('track', 'Lead', {}, info.eventId ? { eventID: info.eventId } : undefined);
  } catch {}
}

export default function Consent({ locale, tracking, privacyHref }) {
  const t = T[locale] || T.en;
  const active = !!(tracking && (tracking.ga4 || tracking.gtm || tracking.gads_tag || tracking.gads || tracking.meta));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!active) return;
    window.__esvTracking = tracking;
    let v = null;
    try { v = localStorage.getItem(KEY); } catch {}
    if (v === 'yes' || (v !== 'no' && !strictRegion())) load(tracking);
    else if (v !== 'no') setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('esv-consent-open', reopen);
    return () => window.removeEventListener('esv-consent-open', reopen);
  }, [active, tracking]);

  if (!active || !open) return null;
  const choose = (yes) => {
    try { localStorage.setItem(KEY, yes ? 'yes' : 'no'); } catch {}
    setOpen(false);
    if (yes) load(tracking);
    else {
      if (tracking.gtm || tracking.gads_tag) setGoogleConsent(false);
      if (window.__esvG || window.__esvF) window.location.reload(); // withdraw: unload tags
    }
  };
  return (
    <div className="cc" role="dialog" aria-live="polite" aria-label={t.h}>
      <strong className="cc-h">{t.h}</strong>
      <p className="cc-p">{t.p} {privacyHref ? <a href={privacyHref}>{t.more}</a> : null}</p>
      <div className="cc-btns">
        <button type="button" className="cc-btn" onClick={() => choose(false)}>{t.no}</button>
        <button type="button" className="cc-btn" onClick={() => choose(true)}>{t.yes}</button>
      </div>
    </div>
  );
}

export function ConsentLink({ label }) {
  return (
    <button type="button" className="ftr-text cc-link" onClick={() => window.dispatchEvent(new Event('esv-consent-open'))}>{label}</button>
  );
}
