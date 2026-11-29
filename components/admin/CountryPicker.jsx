'use client';

import { useMemo, useState } from 'react';
import Flag from '@/components/Flag';

// Checkbox list of all known countries with search + bulk actions. Submits cc_XX=on fields.
export default function CountryPicker({ items, initial }) {
  const [on, setOn] = useState(() => new Set(initial));
  const [q, setQ] = useState('');
  const [only, setOnly] = useState(false);
  const list = useMemo(() => {
    const s = q.trim().toLocaleLowerCase('tr');
    return items.filter((i) => (!only || on.has(i.code)) && (!s || i.name.toLocaleLowerCase('tr').includes(s) || i.code.toLowerCase().includes(s) || i.dial.includes(s)));
  }, [items, q, only, on]);
  const toggle = (c) => setOn((prev) => {
    const n = new Set(prev);
    n.has(c) ? n.delete(c) : n.add(c);
    return n;
  });
  return (
    <div className="ccp">
      <div className="ccp-bar">
        <input className="inp" type="search" placeholder="Ülke, kod veya +90 ara…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ülke ara" />
        <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Sadece açık olanlar</label>
        <span className="chip chip--gold">{on.size} / {items.length} açık</span>
        <button type="button" className="linkbtn" onClick={() => setOn(new Set(items.map((i) => i.code)))}>Tümünü aç</button>
        <button type="button" className="linkbtn" onClick={() => setOn(new Set(['DE', 'AT', 'CH', 'TR']))}>Sıfırla (DE, AT, CH, TR)</button>
      </div>
      {/* hidden inputs keep the full selection even while the list is filtered */}
      {[...on].map((c) => <input key={c} type="hidden" name={`cc_${c}`} value="on" />)}
      <ul className="ccp-list">
        {list.map((i) => (
          <li key={i.code}>
            <label className={on.has(i.code) ? 'ccp-item ccp-item--on' : 'ccp-item'}>
              <input type="checkbox" checked={on.has(i.code)} onChange={() => toggle(i.code)} />
              <Flag code={i.code} width={20} />
              <span className="ccp-name">{i.name}</span>
              <span className="muted">{i.dial}</span>
            </label>
          </li>
        ))}
        {!list.length ? <li className="muted" style={{ padding: 12 }}>Sonuç yok.</li> : null}
      </ul>
    </div>
  );
}
