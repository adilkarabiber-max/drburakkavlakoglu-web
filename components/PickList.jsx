'use client';
// In-page dropdown (replaces the browser's native <select> popup)
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import Flag from '@/components/Flag';

export default function PickList({ id, icon, value, onChange, options, placeholder, searchPlaceholder, groups, flags = false, suffix, variant, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(-1);
  const ref = useRef(null);
  const listRef = useRef(null);
  const searchRef = useRef(null);
  const searchable = options.length > 12;

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    // keyboard only on mouse devices; on phones it shrinks the screen and hides the list
    const fine = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
    if (searchable && fine) setTimeout(() => searchRef.current?.focus(), 0);
    // bring the whole panel into view so the list can be scrolled
    setTimeout(() => {
      const panel = ref.current?.querySelector('.pick-panel');
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      const over = r.bottom - (window.innerHeight - 12);
      if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' });
    }, 30);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('touchstart', close); };
  }, [open, searchable]);

  const norm = (s) => s.toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const shown = q ? options.filter(([v, label]) => norm(label).includes(norm(q)) || (suffix && suffix(v).includes(q))) : options;
  const current = options.find(([v]) => v === value);

  function pick(v) {
    onChange(v);
    setOpen(false);
    setQ('');
  }

  function onKey(e) {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(true); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(shown.length - 1, a + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (e.key === 'Enter' && active >= 0 && shown[active]) { e.preventDefault(); pick(shown[active][0]); }
  }

  useEffect(() => {
    const el = listRef.current?.querySelector('[data-active="true"]');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <div className={`pick${open ? ' pick--open' : ''}`} ref={ref} onKeyDown={onKey}>
      {variant === 'cc' ? (
        <button type="button" id={id} className="tel-cc" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel} onClick={() => { setOpen(!open); setActive(-1); }}>
          <Flag code={value} />
          <span>{suffix ? suffix(value) : value}</span>
          <svg className="pick-caret" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      ) : (
        <button
          type="button"
          id={id}
          className={`inp pick-btn${current ? '' : ' pick-btn--empty'}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => { setOpen(!open); setActive(-1); }}
        >
          {flags && current && current[0] !== 'OTHER' ? <Flag code={current[0]} /> : icon ? <Icon name={icon} size={18} /> : null}
          <span className="pick-val">{current ? current[1] : placeholder}</span>
          <svg className="pick-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      )}
      {open ? (
        <div className={`pick-panel${variant === 'cc' ? ' pick-panel--cc' : ''}`}>
          {searchable ? (
            <div className="pick-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input ref={searchRef} type="text" value={q} placeholder={searchPlaceholder} onChange={(e) => { setQ(e.target.value); setActive(0); }} aria-label={searchPlaceholder} />
            </div>
          ) : null}
          <ul role="listbox" className="pick-list" ref={listRef} aria-labelledby={id}>
            {shown.map(([v, label], i) => (
              <li key={v} role="option" aria-selected={v === value}>
                {groups && !q && groups.includes(i) ? <span className="pick-sep" aria-hidden="true" /> : null}
                <button type="button" data-active={i === active} className={`pick-opt${v === value ? ' pick-opt--on' : ''}${i === active ? ' pick-opt--act' : ''}`} onClick={() => pick(v)} onMouseEnter={() => setActive(i)}>
                  <span className="pick-lbl">
                    {flags ? (v === 'OTHER' ? <span className="pick-noflag" /> : <Flag code={v} />) : null}
                    <span>{label}</span>
                  </span>
                  {suffix ? <span className="pick-suf">{suffix(v)}</span> : v === value ? <Icon name="check" size={15} strokeWidth={2.4} /> : null}
                </button>
              </li>
            ))}
            {!shown.length ? <li className="pick-empty">–</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
