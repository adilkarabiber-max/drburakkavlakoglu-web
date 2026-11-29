import { NextResponse } from 'next/server';

// Demo mode was removed. Old links clear the leftover cookie and go back to the panel.
export function GET(request) {
  const res = NextResponse.redirect(new URL('/admin', request.url), 303);
  res.cookies.set('esv_demo', '', { path: '/', maxAge: 0 });
  return res;
}
