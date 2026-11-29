'use client';
// BMI calculator section (bariatric pages). Sends values to the page form via a custom event.

import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { bmiValue, bmiClass } from '@/lib/bmi';

const STOPS = [15, 18.5, 25, 30, 35, 40, 50];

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
          <div className="bmi-viz" aria-hidden="true">
            <svg className="bmi-gauge" viewBox="0 0 200 112">
              <defs>
                <linearGradient id="bmiG" x1="0" x2="1">
                  <stop offset="0" stopColor="#9DB7D8" /><stop offset=".2" stopColor="#6FB58E" /><stop offset=".45" stopColor="#8FDDD5" />
                  <stop offset=".65" stopColor="#E39A5F" /><stop offset="1" stopColor="#B84E4E" />
                </linearGradient>
              </defs>
              <path d="M16 100 A84 84 0 0 1 184 100" fill="none" stroke="url(#bmiG)" strokeWidth="14" strokeLinecap="round" />
              <g className="bmi-needle" style={{ transform: `rotate(${b ? -90 + pos * 1.8 : -90}deg)` }}>
                <line x1="100" y1="100" x2="100" y2="30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </g>
              <circle cx="100" cy="100" r="9" fill="currentColor" />
            </svg>
            <svg className={`bmi-body${b ? ' is-on' : ''}`} viewBox="0 0 60 120" style={{ '--bw': b ? Math.min(1.75, Math.max(0.75, 0.6 + b / 50)) : 1 }}>
              <circle cx="30" cy="14" r="10" fill="currentColor" />
              <g className="bmi-torso"><rect x="16" y="28" width="28" height="48" rx="13" fill="currentColor" /></g>
              <rect x="18" y="72" width="10" height="44" rx="5" fill="currentColor" />
              <rect x="32" y="72" width="10" height="44" rx="5" fill="currentColor" />
            </svg>
          </div>
          <span className="bmi-label">{L.your}</span>
          <strong className={`bmi-val${b ? ' is-on' : ''}`} key={b ? b.toFixed(1) : 'x'}>{b ? b.toFixed(1) : '–'}</strong>
          <span className={`bmi-class${c !== null ? ` bmi-class--${c}` : ''}`}>{c !== null ? L.classes[c] : L.empty}</span>
          <div className="bmi-scale" aria-hidden="true">
            <div className="bmi-bar">
              {b ? <span className="bmi-pin" style={{ left: `${pos}%` }} /> : null}
            </div>
            <div className="bmi-ticks">
              {STOPS.slice(1, -1).map((s) => (
                <span key={s} style={{ left: `${((s - 15) / 35) * 100}%` }}>{s}</span>
              ))}
            </div>
          </div>
          {c !== null ? <p className="bmi-note">{L.notes[c]}</p> : null}
          <a href="#form" className="btn btn--dark btn--block">{L.cta} <Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </section>
  );
}
