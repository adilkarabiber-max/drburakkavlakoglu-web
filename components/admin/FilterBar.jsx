'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useRef } from 'react';

/*
  Compact filter bar: dropdowns + toggles + search, applied on change.
  fields: [{ name, label, value, options: [[value, label]] }]
  toggles: [{ name, label, on }]
*/
export default function FilterBar({ fields = [], toggles = [], search = null, keep = {}, count = null }) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef(null);

  const apply = () => {
    const fd = new FormData(ref.current);
    const p = new URLSearchParams();
    Object.entries(keep).forEach(([k, v]) => v && p.set(k, v));
    for (const [k, v] of fd.entries()) if (v) p.set(k, v);
    const s = p.toString();
    router.push(`${pathname}${s ? `?${s}` : ''}`);
  };
  const active = fields.filter((f) => f.value).length + toggles.filter((t) => t.on).length + (search?.value ? 1 : 0);

  return (
    <form ref={ref} className="fbar" onSubmit={(e) => { e.preventDefault(); apply(); }}>
      <span className="fbar-ic" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
      </span>
      {search ? (
        <label className="fbar-search">
          <span className="sr-only">{search.label}</span>
          <input type="search" name={search.name} defaultValue={search.value || ''} placeholder={search.placeholder} />
        </label>
      ) : null}
      {fields.map((f) => (
        <label key={f.name} className={`fbar-sel${f.value ? ' fbar-sel--on' : ''}`}>
          <span className="fbar-lbl">{f.label}</span>
          <select name={f.name} defaultValue={f.value || ''} onChange={apply}>
            <option value="">Tümü</option>
            {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      ))}
      {toggles.map((t) => (
        <label key={t.name} className={`fbar-tog${t.on ? ' fbar-tog--on' : ''}`}>
          <input type="checkbox" name={t.name} value="1" defaultChecked={t.on} onChange={apply} />
          <span>{t.label}</span>
        </label>
      ))}
      <span className="fbar-end">
        {count !== null ? <span className="fbar-count">{count}</span> : null}
        {active ? (
          <button type="button" className="linkbtn" onClick={() => router.push(`${pathname}${Object.keys(keep).length ? `?${new URLSearchParams(Object.fromEntries(Object.entries(keep).filter(([, v]) => v)))}` : ''}`)}>
            Filtreleri temizle ({active})
          </button>
        ) : null}
      </span>
    </form>
  );
}
