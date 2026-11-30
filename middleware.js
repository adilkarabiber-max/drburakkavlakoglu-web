import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './lib/supabase/env';

const LOCALES = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];
const DEFAULT_LOCALE = 'tr';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const flags = pathname.startsWith('/admin') || pathname.startsWith('/api') ? null : await siteFlags();

  // 1) "/" → best matching (enabled) language
  if (pathname === '/') {
    const accept = request.headers.get('accept-language') || '';
    const preferred =
      accept
        .split(',')
        .map((part) => part.trim().slice(0, 2).toLowerCase())
        .find((code) => flags.locales.includes(code)) || flags.def;
    const url = request.nextUrl.clone();
    url.pathname = `/${preferred}`;
    return NextResponse.redirect(url, 307);
  }

  // 2) Admin area: refresh session, require login
  if (pathname.startsWith('/admin')) {
    return handleAdmin(request);
  }

  // 2b) Language switched off in Admin → Ayarlar → its pages go to the default language
  const seg = pathname.split('/')[1];
  if (flags && LOCALES.includes(seg) && !flags.locales.includes(seg)) {
    return NextResponse.redirect(new URL(`/${flags.def}`, request.url), 307);
  }

  // 3) Maintenance mode (toggled in /admin/ayarlar). Signed-in staff still see the live site.
  if (flags && !pathname.startsWith('/bakim') && flags.maintenance) {
    const staff = request.cookies.getAll().some((c) => c.name.startsWith('sb-') && c.name.includes('auth-token'));
    if (!staff) {
      const url = request.nextUrl.clone();
      const first = pathname.split('/')[1];
      url.pathname = '/bakim';
      url.search = LOCALES.includes(first) ? `?l=${first}` : '';
      const res = NextResponse.rewrite(url, { status: 503 });
      res.headers.set('Retry-After', '3600');
      res.headers.set('Cache-Control', 'no-store');
      setCountry(request, res);
      return res;
    }
  }

  // 4) Old URLs (e.g. from the old WordPress site) → 301 redirects managed in the admin panel
  const first = pathname.split('/')[1];
  if (!LOCALES.includes(first) && !pathname.startsWith('/api')) {
    const hit = await findRedirect(pathname);
    if (hit) {
      if (hit.status_code === 410) {
        return new NextResponse('Gone', { status: 410 });
      }
      return NextResponse.redirect(new URL(hit.target_path, request.url), hit.status_code);
    }
  }

  // Visitor country (Vercel geo) for the cookie banner: shown only where consent is legally required (EU/EEA, UK, CH)
  return setCountry(request, NextResponse.next());
}

function setCountry(request, res) {
  const cc = (request.headers.get('x-vercel-ip-country') || '').toUpperCase().slice(0, 2);
  if (/^[A-Z]{2}$/.test(cc) && request.cookies.get('esv_cc')?.value !== cc) {
    res.cookies.set('esv_cc', cc, { path: '/', maxAge: 60 * 60 * 24 * 7, sameSite: 'lax', secure: true });
  }
  return res;
}

// Maintenance + language switches from site_settings, cached 20 s per edge instance so the site stays fast
let flagCache = { at: 0, v: { maintenance: false, locales: LOCALES, def: DEFAULT_LOCALE } };
async function siteFlags() {
  if (Date.now() - flagCache.at < 20000) return flagCache.v;
  let v = flagCache.v;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?select=key,value&key=in.(maintenance,locales)&is_public=eq.true`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: 'no-store' });
    if (res.ok) {
      const rows = await res.json();
      const m = rows.find((r) => r.key === 'maintenance')?.value || {};
      const l = rows.find((r) => r.key === 'locales')?.value || {};
      let locales = Array.isArray(l.enabled) ? LOCALES.filter((x) => l.enabled.includes(x)) : LOCALES;
      if (!locales.length) locales = [DEFAULT_LOCALE];
      const def = locales.includes(l.default) ? l.default : locales.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : locales[0];
      v = { maintenance: !!m.enabled, locales, def };
    }
  } catch {}
  flagCache = { at: Date.now(), v };
  return v;
}

async function findRedirect(pathname) {
  const url = SUPABASE_URL;
  const key = SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const withoutSlash = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const list = encodeURIComponent(`("${withoutSlash.replace(/"/g, '')}","${withSlash.replace(/"/g, '')}")`);
  try {
    const res = await fetch(
      `${url}/rest/v1/redirects?select=target_path,status_code&is_active=eq.true&source_path=in.${list}&limit=1`,
      { headers: { apikey: key }, cache: 'no-store' }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows[0] || null;
  } catch {
    return null;
  }
}

async function handleAdmin(request) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLogin = request.nextUrl.pathname.startsWith('/admin/login') || request.nextUrl.pathname.startsWith('/admin/kayit');
  if (!user && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (user && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|admin-sw.js|admin.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|pdf)$).*)'],
};
