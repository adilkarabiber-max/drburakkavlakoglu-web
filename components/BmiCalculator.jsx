'use client';
// BMI calculator section (bariatric pages). Sends values to the page form via a custom event.

import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { bmiValue, bmiClass } from '@/lib/bmi';

const STOPS = [15, 18.5, 25, 30, 35, 40, 50];
const RANGES = ['< 18,5', '18,5 – 24,9', '25 – 29,9', '30 – 34,9', '35 – 39,9', '≥ 40'];

export default function BmiCalculator({ L }) {
  const [h, setH] = useState('');
  const [w, setW] = useState('');
  const b = bmiValue(h, w);
  const c = bmiClass(b);
  const pos = b ? Math.min(100, Math.max(0, ((b - 15) / 35) * 100)) : 0;

  useEffect(() => {
    if (b) window.dispatchEvent(new CustomEvent('esv-bmi', { detail: { h, w } }));
  }, [b, h, w]);

  return (
    <section className="sec bmi" id="bmi">
      <div className="wrap bmi-in">
        <div className="bmi-copy">
          <span className="ha-eyebrow">{L.eyebrow}</span>
          <h2 className="h2 ha-h">{L.h}</h2>
          <p className="lead">{L.lead}</p>
          <div className="bmi-fields">
            <div className="fl">
              <label htmlFor="bmi-h">{L.height}</label>
              <div className="bmi-inp">
                <input id="bmi-h" className="inp" type="number" inputMode="numeric" min="120" max="230" placeholder="170" value={h} onChange={(e) => setH(e.target.value)} />
                <span>{L.cm}</span>
              </div>
            </div>
            <div className="fl">
              <label htmlFor="bmi-w">{L.weight}</label>
              <div className="bmi-inp">
                <input id="bmi-w" className="inp" type="number" inputMode="numeric" min="30" max="350" placeholder="110" value={w} onChange={(e) => setW(e.target.value)} />
                <span>{L.kg}</span>
              </div>
            </div>
          </div>
          <p className="bmi-disc"><Icon name="shield" size={15} /> {L.disc}</p>
        </div>

        <div className="bmi-card" aria-live="polite">
          <span className="bmi-label">{L.your}</span>
          <strong className="bmi-val">{b ? b.toFixed(1) : '–'}</strong>
          <span className={`bmi-class${c !== null ? ` bmi-class--${c}` : ''}`}>{c !== null ? L.classes[c] : L.empty}</span>
          <div className="bmi-scale" aria-hidden="true">
            <div className="bmi-bar">
              {b ? <span className="bmi-pin" style={{ left: `${pos}%` }} /> : null}
            </div>
            <div className="bmi-ticks">
              {STOPS.map((s, i) => (
                <span key={s} className={i === 0 ? 'first' : i === STOPS.length - 1 ? 'last' : ''} style={{ left: `${((s - 15) / 35) * 100}%` }}>{i === STOPS.length - 1 ? `${s}+` : s}</span>
              ))}
            </div>
          </div>
          <ul className="bmi-legend">
            {RANGES.map((r, i) => (
              <li key={r} className={c === i ? 'on' : ''}>
                <span className={`bmi-dot bmi-dot--${i}`} />
                <b>{r}</b>
                <span>{L.classes[i]}</span>
              </li>
            ))}
          </ul>
          {c !== null ? <p className="bmi-note">{L.notes[c]}</p> : null}
          <a href="#form" className="btn btn--dark btn--block">{L.cta} <Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </section>
  );
}
