// Browser helpers for the admin push notifications (PWA).
import { SUPABASE_URL } from '@/lib/supabase/env';

export const FN_URL = `${SUPABASE_URL}/functions/v1/push`;

export function env() {
  if (typeof window === 'undefined') return { ready: false };
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const safari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  return { ready: true, ios, android, standalone, supported, safari, permission: 'Notification' in window ? Notification.permission : 'unsupported' };
}

export function deviceName() {
  const ua = navigator.userAgent || '';
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Cihaz';
  const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : '';
  return `${os}${br ? ` · ${br}` : ''}${env().standalone ? ' · uygulama' : ''}`;
}

const toKey = (b64) => {
  const p = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const s = atob(p);
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

export async function registerSW() {
  return navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' });
}

export async function currentSubscription() {
  if (!('serviceWorker' in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration('/admin');
  return reg ? reg.pushManager.getSubscription() : null;
}

export async function subscribe() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return { ok: false, reason: perm };
  const reg = await registerSW();
  await navigator.serviceWorker.ready;
  const { publicKey } = await (await fetch(FN_URL)).json();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey) });
  return { ok: true, sub: sub.toJSON() };
}
