'use client';

import { useEffect, useRef, useState } from 'react';
import Select from '@/components/admin/Select';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const pad = (n) => String(n).padStart(2, '0');

// value / output: "YYYY-MM-DDTHH:mm" (Istanbul local) or ""
function parse(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v || '');
  return m ? { y: +m[1], mo: +m[2] - 1, d: +m[3], h: +m[4], mi: +m[5] } : null;
}
function nowIstanbul() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { y: +p.year, mo: +p.month - 1, d: +p.day, h: +p.hour, mi: +p.minute };
}

export default function DateTimePicker({ name, defaultValue = '', emptyLabel = 'Seçilmedi' }) {
  const [val, setVal] = useState(parse(defaultValue));
  const [open, setOpen] = useState(false);
  const init = val || nowIstanbul();
  const [view, setView] = useState({ y: init.y, mo: init.mo });
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const out = val ? `${val.y}-${pad(val.mo + 1)}-${pad(val.d)}T${pad(val.h)}:${pad(val.mi)}` : '';
  const label = val ? `${val.d} ${MONTHS[val.mo]} ${val.y}, ${pad(val.h)}:${pad(val.mi)}` : emptyLabel;

  const first = new Date(Date.UTC(view.y, view.mo, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(view.y, view.mo + 1, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const today = nowIstanbul();
  const move = (n) => setView((v) => { const m = v.mo + n; return { y: v.y + Math.floor(m / 12), mo: ((m % 12) + 12) % 12 }; });
  const pick = (d) => setVal((v) => ({ y: view.y, mo: view.mo, d, h: v ? v.h : 9, mi: v ? v.mi : 0 }));
  const setTime = (k) => (x) => setVal((v) => ({ ...(v || { ...today, h: 9, mi: 0 }), [k]: +x }));
  const minutes = [0, 15, 30, 45];
  if (val && !minutes.includes(val.mi)) minutes.push(val.mi);
  minutes.sort((a, b) => a - b);

  return (
    <div className="dtp" ref={box}>
      <input type="hidden" name={name} value={out} />
      <button type="button" className={`inp dtp-btn${val ? '' : ' dtp-btn--empty'}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
        <span>{label}</span>
      </button>
      {open ? (
        <div className="dtp-pop" role="dialog" aria-label="Tarih ve saat seç">
          <div className="dtp-head">
            <button type="button" onClick={() => move(-1)} aria-label="Önceki ay">‹</button>
            <strong>{MONTHS[view.mo]} {view.y}</strong>
            <button type="button" onClick={() => move(1)} aria-label="Sonraki ay">›</button>
          </div>
          <div className="dtp-grid">
            {DAYS.map((d) => <span key={d} className="dtp-dow">{d}</span>)}
            {cells.map((d, i) =>
              d ? (
                <button
                  type="button"
                  key={i}
                  className={`dtp-day${val && val.y === view.y && val.mo === view.mo && val.d === d ? ' on' : ''}${today.y === view.y && today.mo === view.mo && today.d === d ? ' today' : ''}`}
                  onClick={() => pick(d)}
                >
                  {d}
                </button>
              ) : <span key={i} />,
            )}
          </div>
          <div className="dtp-time">
            <span>Saat</span>
            <Select small value={val ? val.h : 9} onChange={setTime('h')} options={Array.from({ length: 24 }, (_, h) => [h, pad(h)])} ariaLabel="Saat" />
            <b>:</b>
            <Select small value={val ? val.mi : 0} onChange={setTime('mi')} options={minutes.map((m) => [m, pad(m)])} ariaLabel="Dakika" />
          </div>
          <div className="dtp-foot">
            <button type="button" className="linkbtn" onClick={() => { setVal(null); setOpen(false); }}>Temizle</button>
            <button type="button" className="linkbtn" onClick={() => { const n = nowIstanbul(); setVal(n); setView({ y: n.y, mo: n.mo }); }}>Şimdi</button>
            <button type="button" className="btn btn--primary dtp-ok" onClick={() => setOpen(false)}>Tamam</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
