'use client';

import { useState } from 'react';
import Select from '@/components/admin/Select';
import { STAGE_COLORS, stageKeyFrom } from '@/lib/crm-stages';

const BASE = [
  ['new', 'Yeni başvuru'],
  ['contacted', 'Ön görüşme'],
  ['medical_review', 'Tetkik incelemesi'],
  ['offer_sent', 'Muayene randevusu'],
  ['booked', 'Ameliyat planlandı'],
  ['completed', 'Ameliyat sonrası takip (kapalı)'],
  ['lost', 'Kapandı (kapalı)'],
];

export default function StageEditor({ action, initial, counts, allowRemove = true }) {
  const [list, setList] = useState(initial);
  const [moves, setMoves] = useState({});
  const [removed, setRemoved] = useState([]);
  const [newLabel, setNewLabel] = useState('');

  const upd = (i, k, v) => setList((l) => l.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const swap = (i, d) => setList((l) => {
    const j = i + d;
    if (j < 0 || j >= l.length) return l;
    const c = [...l];
    [c[i], c[j]] = [c[j], c[i]];
    return c;
  });
  const remove = (i) => {
    const s = list[i];
    if (list.length <= 1) return;
    const rest = list.filter((_, j) => j !== i);
    if (initial.some((x) => x.key === s.key)) {
      setRemoved((r) => [...r, s]);
      setMoves((m) => ({ ...m, [s.key]: rest[0].key }));
    }
    setList(rest);
  };
  const undo = (s) => {
    setRemoved((r) => r.filter((x) => x.key !== s.key));
    setMoves(({ [s.key]: _, ...m }) => m);
    setList((l) => [...l, s]);
  };
  const add = () => {
    const label = newLabel.trim().slice(0, 40);
    if (!label) return;
    const taken = new Set([...list, ...removed, ...initial].map((s) => s.key));
    setList((l) => [...l, { key: stageKeyFrom(label, taken), label, color: STAGE_COLORS[l.length % STAGE_COLORS.length], base: 'contacted', hint: '' }]);
    setNewLabel('');
  };
  const options = list.map((s) => [s.key, s.label]);

  return (
    <form action={action} className="stack">
      <input type="hidden" name="stages" value={JSON.stringify(list)} />
      <input type="hidden" name="moves" value={JSON.stringify(moves)} />

      <section className="card card--flush">
        <ul className="stg-list">
          {list.map((s, i) => (
            <li key={s.key} className="stg">
              <div className="stg-order">
                <button type="button" onClick={() => swap(i, -1)} disabled={!i} aria-label="Yukarı taşı">↑</button>
                <button type="button" onClick={() => swap(i, 1)} disabled={i === list.length - 1} aria-label="Aşağı taşı">↓</button>
              </div>
              <span className="stg-dot" style={{ background: s.color }} aria-hidden="true" />
              <div className="stg-main">
                <input className="inp stg-name" value={s.label} onChange={(e) => upd(i, 'label', e.target.value)} maxLength={40} aria-label="Aşama adı" />
                <input className="inp stg-hint" value={s.hint} onChange={(e) => upd(i, 'hint', e.target.value)} maxLength={60} placeholder="Kısa açıklama" aria-label="Kısa açıklama" />
              </div>
              <div className="stg-colors" role="radiogroup" aria-label="Renk">
                {STAGE_COLORS.map((c) => (
                  <button type="button" key={c} role="radio" aria-checked={s.color === c} className={`stg-color${s.color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => upd(i, 'color', c)} aria-label={c} />
                ))}
              </div>
              <div className="stg-base">
                <small className="muted">Durum</small>
                <Select small value={s.base} onChange={(v) => upd(i, 'base', v)} options={BASE} ariaLabel="Sistem durumu" />
              </div>
              <span className="stg-count" title="Bu aşamadaki hasta">{counts[s.key] || 0}</span>
              {allowRemove ? <button type="button" className="linkbtn stg-del" onClick={() => remove(i)} disabled={list.length <= 1} aria-label={`${s.label} aşamasını kaldır`}>Kaldır</button> : null}
            </li>
          ))}
        </ul>
        <div className="stg-add">
          <input className="inp" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} maxLength={40} placeholder="Yeni aşama adı, ör. Uçuş planlandı" aria-label="Yeni aşama adı" />
          <button type="button" className="btn btn--ghost" onClick={add} disabled={!newLabel.trim()}>+ Aşama ekle</button>
        </div>
      </section>

      {removed.length ? (
        <section className="card">
          <h2 className="h2">Kaldırılan aşamalar</h2>
          <ul className="stg-removed">
            {removed.map((s) => (
              <li key={s.key}>
                <span><strong>{s.label}</strong> · {counts[s.key] || 0} hasta</span>
                {counts[s.key] ? (
                  <span className="stg-move">
                    <small className="muted">Hastaları taşı:</small>
                    <Select small value={moves[s.key]} onChange={(v) => setMoves((m) => ({ ...m, [s.key]: v }))} options={options} ariaLabel="Taşınacak aşama" />
                  </span>
                ) : null}
                <button type="button" className="linkbtn" onClick={() => undo(s)}>Geri al</button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="actions">
        <button className="btn btn--primary" type="submit">Kaydet</button>
      </div>
    </form>
  );
}
