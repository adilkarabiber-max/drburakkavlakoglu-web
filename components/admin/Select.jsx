'use client';

import { useEffect, useId, useRef, useState } from 'react';

// Styled dropdown that opens inside the page (replaces the native <select> popup).
// options: [[value, label]]; submits through a hidden input when `name` is set.
export default function Select({ name, value, defaultValue = '', onChange, options, placeholder = '—', ariaLabel, className = '', small = false }) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const cur = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const box = useRef(null);
  const list = useRef(null);
  const id = useId();
  const sel = options.find(([v]) => String(v) === String(cur));

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    const i = options.findIndex(([v]) => String(v) === String(cur));
    setHi(i < 0 ? 0 : i);
    return () => document.removeEventListener('mousedown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && list.current && hi >= 0) list.current.children[hi]?.scrollIntoView({ block: 'nearest' });
  }, [hi, open]);

  const choose = (v) => {
    if (!controlled) setInner(v);
    onChange?.(v);
    setOpen(false);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      setHi((h) => Math.max(0, Math.min(options.length - 1, h + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && hi >= 0) choose(options[hi][0]);
      else setOpen(true);
    }
  };

  return (
    <div className={`sel${open ? ' sel--open' : ''}${small ? ' sel--sm' : ''} ${className}`} ref={box}>
      {name ? <input type="hidden" name={name} value={cur ?? ''} /> : null}
      <button
        type="button"
        className="inp sel-btn"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
      >
        <span className={sel ? '' : 'sel-ph'}>{sel ? sel[1] : placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
      </button>
      {open ? (
        <ul className="sel-pop" role="listbox" id={id} ref={list}>
          {options.map(([v, l], i) => (
            <li
              key={String(v)}
              role="option"
              aria-selected={String(v) === String(cur)}
              className={`${String(v) === String(cur) ? 'on' : ''}${i === hi ? ' hi' : ''}`}
              onMouseEnter={() => setHi(i)}
              onMouseDown={(e) => { e.preventDefault(); choose(v); }}
            >
              {l}
              {String(v) === String(cur) ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
