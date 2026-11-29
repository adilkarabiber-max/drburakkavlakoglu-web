'use client';

import { useState } from 'react';

// Review text clamped to a fixed height; longer ones get a "read more" toggle.
export default function ReviewText({ text, more, less, limit = 220 }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;
  return (
    <div className="tcm-body">
      <p className={`tcm-text${long && !open ? ' is-clamped' : ''}`}>“{text}”</p>
      {long ? (
        <button type="button" className="tcm-more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? less : more}
        </button>
      ) : null}
    </div>
  );
}
