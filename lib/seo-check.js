// Simple length checks shown in the admin SEO pages
export function titleCheck(t = '') {
  const n = t.length;
  if (!n) return { n, tone: 'bad', text: 'Eksik' };
  if (n > 65) return { n, tone: 'warn', text: 'Uzun – Google kısaltabilir' };
  if (n < 25) return { n, tone: 'warn', text: 'Kısa' };
  return { n, tone: 'ok', text: 'İyi' };
}
export function descCheck(t = '') {
  const n = t.length;
  if (!n) return { n, tone: 'bad', text: 'Eksik' };
  if (n > 160) return { n, tone: 'warn', text: 'Uzun – Google kısaltabilir' };
  if (n < 70) return { n, tone: 'warn', text: 'Kısa' };
  return { n, tone: 'ok', text: 'İyi' };
}
