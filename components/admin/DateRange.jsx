'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const parse = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? new Date(`${s}T00:00:00Z`) : null);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const fmt = (d, year) => `${d.getUTCDate()} ${SHORT[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ''}`;

function presets(today) {
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth();
  return [
    ['Bugün', today, today],
    ['Dün', addDays(today, -1), addDays(today, -1)],
    ['Son 7 gün', addDays(today, -6), today],
    ['Son 30 gün', addDays(today, -29), today],
    ['Son 90 gün', addDays(today, -89), today],
    ['Bu ay', new Date(Date.UTC(y, m, 1)), today],
    ['Geçen ay', new Date(Date.UTC(y, m - 1, 1)), new Date(Date.UTC(y, m, 0))],
    ['Bu yıl', new Date(Date.UTC(y, 0, 1)), today],
  ];
}

// from / to: "YYYY-MM-DD" (Istanbul days, inclusive); today: "YYYY-MM-DD"
export default function DateRange({ from, to, today: todayStr, param = { from: 'bas', to: 'bit' }, keep = {} }) {
  const router = useRouter();
  const pathname = usePathname();
  const today = parse(todayStr);
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(parse(from));
  const [b, setB] = useState(parse(to));
  const [hover, setHover] = useState(null);
  const [view, setView] = useState(() => { const d = parse(to) || today; return { y: d.getUTCFullYear(), mo: d.getUTCMonth() - 1 }; });
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const go = (x, y) => {
    const p = new URLSearchParams(keep);
    p.set(param.from, iso(x));
    p.set(param.to, iso(y));
    setOpen(false);
    router.push(`${pathname}?${p.toString()}`);
  };
  const pick = (d) => {
    if (d > today) return;
    if (!a || (a && b)) { setA(d); setB(null); return; }
    if (d < a) { setB(a); setA(d); } else setB(d);
  };
  const ps = presets(today);
  const active = ps.find(([, x, y]) => iso(x) === from && iso(y) === to);
  const label = active ? active[0] : `${fmt(parse(from), parse(from).getUTCFullYear() !== parse(to).getUTCFullYear())} – ${fmt(parse(to), true)}`;

  const month = (y, mo) => {
    const first = new Date(Date.UTC(y, mo, 1));
    const lead = (first.getUTCDay() + 6) % 7;
    const n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const end = b || (a && hover && hover > a ? hover : null);
    return (
      <div className="drp-month">
        <strong>{MONTHS[first.getUTCMonth()]} {first.getUTCFullYear()}</strong>
        <div className="dtp-grid">
          {DAYS.map((d) => <span key={d} className="dtp-dow">{d}</span>)}
          {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: n }, (_, i) => {
            const d = new Date(Date.UTC(y, mo, i + 1));
            const future = d > today;
            const isA = a && +d === +a;
            const isB = end && +d === +end;
            const inR = a && end && d > a && d < end;
            return (
              <button
                type="button"
                key={i}
                disabled={future}
                className={`dtp-day${isA || isB ? ' on' : ''}${inR ? ' in' : ''}${+d === +today ? ' today' : ''}`}
                onClick={() => pick(d)}
                onMouseEnter={() => setHover(d)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  };
  const m1 = { y: view.y + Math.floor(view.mo / 12), mo: ((view.mo % 12) + 12) % 12 };
  const m2 = { y: view.y + Math.floor((view.mo + 1) / 12), mo: (((view.mo + 1) % 12) + 12) % 12 };

  return (
    <div className="drp" ref={box}>
      <button type="button" className="drp-btn" onClick={() => { setOpen((o) => !o); setA(parse(from)); setB(parse(to)); }} aria-expanded={open} aria-haspopup="dialog">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
        <span>{label}</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
      </button>
      {open ? (
        <div className="drp-pop" role="dialog" aria-label="Tarih aralığı seç">
          <ul className="drp-presets">
            {ps.map(([l, x, y]) => (
              <li key={l}><button type="button" className={active && active[0] === l ? 'on' : ''} onClick={() => go(x, y)}>{l}</button></li>
            ))}
          </ul>
          <div className="drp-cal">
            <div className="drp-nav">
              <button type="button" onClick={() => setView((v) => ({ ...v, mo: v.mo - 1 }))} aria-label="Önceki ay">‹</button>
              <button type="button" onClick={() => setView((v) => ({ ...v, mo: v.mo + 1 }))} aria-label="Sonraki ay">›</button>
            </div>
            <div className="drp-months">
              {month(m1.y, m1.mo)}
              {month(m2.y, m2.mo)}
            </div>
            <div className="drp-foot">
              <span className="muted">{a ? fmt(a, true) : 'Başlangıç'} – {b ? fmt(b, true) : 'Bitiş'}</span>
              <button type="button" className="btn btn--primary dtp-ok" disabled={!a || !b} onClick={() => go(a, b)}>Uygula</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
