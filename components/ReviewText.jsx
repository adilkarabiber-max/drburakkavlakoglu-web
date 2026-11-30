'use client';

import { useState } from 'react';

// Review text clamped to a fixed height; longer ones get a "read more" toggle.
// If a translation is given, it is shown first, marked as translated, with a switch to the original.
export default function ReviewText({ text, more, less, limit = 220, translated, txl }) {
  const [open, setOpen] = useState(false);
  const [orig, setOrig] = useState(false);
  const shown = translated && !orig ? translated : text;
  const long = shown.length > limit;
  return (
    <div className="tcm-body">
      <p className={`tcm-text${long && !open ? ' is-clamped' : ''}`} dir="auto">“{shown}”</p>
      {long ? (
        <button type="button" className="tcm-more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? less : more}
        </button>
      ) : null}
      {translated && txl ? (
        <span className="tcm-tx">
          {!orig ? <span>{txl[0]} · </span> : null}
          <button type="button" className="tcm-more tcm-more--tx" onClick={() => setOrig((v) => !v)}>{orig ? txl[2] : txl[1]}</button>
        </span>
      ) : null}
    </div>
  );
}
