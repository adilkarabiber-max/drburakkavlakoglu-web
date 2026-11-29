import { headers } from 'next/headers';
import { getSettings, whatsappNumber } from '@/lib/settings';
import { MAINT_DEFAULT } from '@/lib/maintenance';

export const dynamic = 'force-dynamic';

const BTN = { de: ['WhatsApp', 'E-Mail', 'Anrufen'], tr: ['WhatsApp', 'E-posta', 'Ara'], en: ['WhatsApp', 'E-mail', 'Call'], es: ['WhatsApp', 'Correo', 'Llamar'] };

export default async function Maintenance({ searchParams }) {
  const sp = (await searchParams) || {};
  let l = ['de', 'tr', 'en', 'es'].includes(sp.l) ? sp.l : null;
  if (!l) {
    const al = ((await headers()).get('accept-language') || '').toLowerCase();
    l = al.startsWith('tr') ? 'tr' : al.startsWith('en') ? 'en' : al.startsWith('es') ? 'es' : 'de';
  }
  const s = await getSettings();
  const m = s.maintenance?.messages?.[l] || {};
  const h = m.h || MAINT_DEFAULT[l].h;
  const p = m.p || MAINT_DEFAULT[l].p;
  const wa = whatsappNumber(s);
  const email = s.contact?.email || '';
  const phone = s.contact?.phone || '';

  return (
    <main className="mt">
      <style>{`
        .mt{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:var(--font-gsans),system-ui,sans-serif;color:#061D49;
          background:radial-gradient(900px 520px at 100% -10%,rgba(201,154,80,.14),transparent 60%),radial-gradient(800px 600px at -10% 110%,rgba(6,29,73,.08),transparent 60%),#F7F9FC}
        .mt-card{max-width:560px;width:100%;text-align:center;background:rgba(255,255,255,.75);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.85);border-radius:24px;box-shadow:0 16px 48px rgba(6,29,73,.08);padding:40px 32px}
        .mt-logo{height:52px;width:auto;display:block;margin:0 auto 26px}
        .mt-line{width:48px;height:3px;border-radius:3px;background:#C99A50;margin:0 auto 22px}
        .mt h1{font-size:30px;font-weight:700;letter-spacing:-.02em;margin:0 0 12px}
        .mt p{font-size:16px;line-height:1.6;color:#3A4660;margin:0}
        .mt-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:26px}
        .mt-btn{display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:999px;background:#061D49;color:#fff;text-decoration:none;font-weight:600;font-size:15px}
        .mt-btn--wa{background:#1F8F4E}.mt-btn--ghost{background:#fff;color:#061D49;border:1px solid #DCE2EA}
      `}</style>
      <div className="mt-card">
        <img className="mt-logo" src="/logo-esviora-200.png" alt="Esviora Health Travel" width="186" height="52" />
        <div className="mt-line" />
        <h1>{h}</h1>
        <p>{p}</p>
        {wa || email || phone ? (
          <div className="mt-btns">
            {wa ? <a className="mt-btn mt-btn--wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">{BTN[l][0]}</a> : null}
            {email ? <a className="mt-btn" href={`mailto:${email}`}>{BTN[l][1]}</a> : null}
            {phone ? <a className="mt-btn mt-btn--ghost" href={`tel:${phone.replace(/\s/g, '')}`}>{BTN[l][2]}</a> : null}
          </div>
        ) : null}
      </div>
    </main>
  );
}
