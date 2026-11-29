'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { moveLead } from '@/app/admin/crm/actions';
import ContactButtons from '@/components/admin/ContactButtons';
import Select from '@/components/admin/Select';

// Kanban board: drag a card to another stage, or use the stage menu on the card (keyboard / mobile).
export default function CrmBoard({ columns, options, cards: initial }) {
  const [cards, setCards] = useState(initial);
  const [over, setOver] = useState(null);
  const [error, setError] = useState('');
  const [, start] = useTransition();

  const move = (id, status) => {
    const prev = cards;
    const card = cards.find((c) => c.id === id);
    if (!card || card.status === status) return;
    setCards(cards.map((c) => (c.id === id ? { ...c, status } : c)));
    setError('');
    start(async () => {
      const res = await moveLead(id, status);
      if (!res?.ok) {
        setCards(prev);
        setError('Aşama değiştirilemedi. Lütfen tekrar deneyin.');
      }
    });
  };

  return (
    <>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="board">
        {columns.map((col) => {
          const list = cards.filter((c) => c.status === col.key);
          return (
            <section
              key={col.key}
              className={`col${over === col.key ? ' col--over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOver(col.key); }}
              onDragLeave={() => setOver((o) => (o === col.key ? null : o))}
              onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), col.key); }}
              aria-label={`${col.label}: ${list.length}`}
            >
              <header className="col-head">
                <span className="col-dot" style={{ background: col.fg }} />
                <strong>{col.label}</strong>
                <span className="col-n">{list.length}</span>
                <small>{col.hint}</small>
              </header>
              <div className="col-body">
                {list.map((c) => (
                  <article
                    key={c.id}
                    className="kcard"
                    draggable
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; }}
                  >
                    <div className="kcard-top">
                      <Link href={`/admin/leads/${c.id}`} className="strong-link">{c.name}</Link>
                      {c.due ? <span className={`due due--${c.due.tone}`}>{c.due.text}</span> : null}
                    </div>
                    <div className="kcard-tags">
                      {c.cat ? <span className="chip chip--gold">{c.cat}</span> : null}
                      <span className="chip">{c.source}</span>
                      {c.files ? <span className="chip">{c.files} dosya</span> : null}
                    </div>
                    {c.nextAction ? <p className="kcard-next">→ {c.nextAction}</p> : null}
                    {c.treatmentDate ? <p className="kcard-next">Tedavi: {c.treatmentDate}</p> : null}
                    {c.phone ? (
                      <div className="kcard-phone">
                        <span className="kcard-num">{c.phone}</span>
                        <ContactButtons id={c.id} phone={c.phone} whatsapp={c.wa} size="sm" />
                      </div>
                    ) : null}
                    <div className="kcard-foot">
                      <span className="muted">{c.ago}{c.owner ? ` · ${c.owner}` : ''}</span>
                      <Select small className="kcard-stage" value={c.status} onChange={(v) => move(c.id, v)} options={options || columns.map((o) => [o.key, o.label])} ariaLabel="Aşama" />
                    </div>
                  </article>
                ))}
                {!list.length ? <p className="col-empty">Kart yok</p> : null}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
