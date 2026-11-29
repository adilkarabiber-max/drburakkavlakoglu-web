'use client';
// Photo / PDF picker: uploads each file straight to private storage via a signed URL.

import { useRef, useState } from 'react';
import { FILE_TYPES, MAX_FILE_BYTES, MAX_FILES, FL } from '@/lib/files';

function fmt(n) {
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export default function FileDrop({ locale, id, files, setFiles }) {
  const L = FL[locale] || FL.en;
  const input = useRef(null);
  const [err, setErr] = useState('');

  function update(key, patch) {
    setFiles((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  }

  async function upload(file, key) {
    try {
      const r = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: file.type, size: file.size }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error('url');
      const put = await fetch(j.url, { method: 'PUT', headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: file });
      if (!put.ok) throw new Error('put');
      update(key, { status: 'done', path: j.path });
    } catch {
      update(key, { status: 'error' });
    }
  }

  function pick(list) {
    setErr('');
    const room = MAX_FILES - files.length;
    const arr = Array.from(list || []);
    if (arr.length > room) setErr(L.errMax);
    const add = [];
    arr.slice(0, Math.max(0, room)).forEach((file) => {
      let type = file.type;
      if (!type && /\.hei[cf]$/i.test(file.name)) type = 'image/heic';
      if (!FILE_TYPES[type]) return setErr(L.errType);
      if (file.size > MAX_FILE_BYTES) return setErr(L.errSize);
      const f = type === file.type ? file : new File([file], file.name, { type });
      const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      add.push({ key, name: file.name.slice(0, 120), size: file.size, status: 'uploading', path: '', file: f });
    });
    if (!add.length) return;
    setFiles((prev) => [...prev, ...add]);
    add.forEach((x) => upload(x.file, x.key));
    if (input.current) input.current.value = '';
  }

  return (
    <div className="fl fdrop">
      <label htmlFor={id}>{L.label}</label>
      <label
        htmlFor={id}
        className="fdrop-zone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 01-7.8-7.8l8.5-8.5a3.7 3.7 0 015.2 5.2l-8.5 8.5a1.8 1.8 0 01-2.6-2.6l7.8-7.8" /></svg>
        <span><strong>{L.add}</strong><small>{L.hint}</small></span>
      </label>
      <input ref={input} id={id} type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf" className="fdrop-input" onChange={(e) => pick(e.target.files)} />
      {files.length ? (
        <ul className="fdrop-list">
          {files.map((f) => (
            <li key={f.key} className={`fdrop-item fdrop-item--${f.status}`}>
              <span className="fdrop-ic" aria-hidden="true">{/\.pdf$/i.test(f.name) ? 'PDF' : 'IMG'}</span>
              <span className="fdrop-name">{f.name}</span>
              <span className="fdrop-meta">{f.status === 'uploading' ? L.uploading : f.status === 'error' ? L.errUp : fmt(f.size)}</span>
              <button type="button" className="fdrop-x" aria-label={`${L.remove}: ${f.name}`} onClick={() => setFiles((prev) => prev.filter((x) => x.key !== f.key))}>×</button>
            </li>
          ))}
        </ul>
      ) : null}
      {err ? <p className="fdrop-err" role="alert">{err}</p> : null}
    </div>
  );
}

export function filesPayload(files) {
  return files.filter((f) => f.status === 'done' && f.path).map((f) => ({ path: f.path, name: f.name }));
}
export function filesBusy(files) {
  return files.some((f) => f.status === 'uploading');
}
