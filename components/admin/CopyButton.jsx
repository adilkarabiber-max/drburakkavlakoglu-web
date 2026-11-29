'use client';

import { useState } from 'react';

export default function CopyButton({ text, label = 'Kopyala' }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement('textarea');
      t.value = text;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" className="btn btn--primary" onClick={copy} aria-live="polite">
      {done ? 'Kopyalandı ✓' : label}
    </button>
  );
}
