'use client';

import { useRef, useState } from 'react';
import Markdown from '@/components/Markdown';
import Flag from '@/components/Flag';
import DateTimePicker from '@/components/admin/DateTimePicker';
import Select from '@/components/admin/Select';
import { blogScore } from '@/lib/seo-score';
import { slugify } from '@/lib/blog';
import { titleCheck, descCheck } from '@/lib/seo-check';
import { SITE_URL } from '@/lib/i18n';

const LANG = { de: 'Almanca', tr: 'Türkçe', en: 'İngilizce' };
const LANG_FLAG = { de: 'DE', tr: 'TR', en: 'GB' };
const CATS = { bariatric: 'Obezite cerrahisi', plastic: 'Plastik cerrahi', hair: 'Saç ekimi', dental: 'Diş tedavisi', eye: 'Göz', face: 'Yüz & boyun' };
const SITE = SITE_URL.replace(/^https?:\/\//, '');

function Ring({ score, tone }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className={`score-ring score-ring--${tone}`} role="img" aria-label={`SEO puanı ${score} / 100`}>
      <svg viewBox="0 0 80 80" width="88" height="88" aria-hidden="true">
        <circle cx="40" cy="40" r={r} className="score-ring-bg" />
        <circle cx="40" cy="40" r={r} className="score-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 40 40)" />
      </svg>
      <strong>{score}</strong>
    </div>
  );
}

export default function BlogEditor({ action, post, toLocal }) {
  const [f, setF] = useState({
    locale: post.locale || 'de',
    title: post.title || '',
    slug: post.slug || '',
    excerpt: post.excerpt || '',
    body: post.body || '',
    category: post.category || '',
    meta_title: post.meta_title || '',
    meta_description: post.meta_description || '',
    focus_keyword: post.focus_keyword || '',
    cover_alt: post.cover_alt || '',
    noindex: !!post.noindex,
  });
  const [slugTouched, setSlugTouched] = useState(!!post.id);
  const [preview, setPreview] = useState(false);
  const [coverName, setCoverName] = useState('');
  const [removeCover, setRemoveCover] = useState(false);
  const bodyRef = useRef(null);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((o) => {
      const n = { ...o, [k]: v };
      if (k === 'title' && !slugTouched) n.slug = slugify(v, o.locale);
      if (k === 'locale' && !slugTouched) n.slug = slugify(o.title, v);
      return n;
    });
  };

  const wrap = (before, after = '', placeholder = '') => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setF((o) => ({ ...o, body: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const line = (prefix, placeholder) => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: s, value } = el;
    const start = value.lastIndexOf('\n', s - 1) + 1;
    const cur = value.slice(start).split('\n')[0];
    const next = value.slice(0, start) + prefix + (cur || placeholder) + value.slice(start + cur.length);
    setF((o) => ({ ...o, body: next }));
    requestAnimationFrame(() => el.focus());
  };

  const sc = blogScore({ ...f, cover_url: removeCover ? (coverName ? 'x' : '') : post.cover_url || (coverName ? 'x' : '') });
  const shownTitle = f.meta_title || f.title;
  const shownDesc = f.meta_description || f.excerpt;
  const tc = titleCheck(shownTitle);
  const dc = descCheck(shownDesc);
  const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  const published = post.status === 'published';

  return (
    <form action={action} className="blog-ed">
      {post.id ? <input type="hidden" name="id" value={post.id} /> : null}
      <div className="blog-main">
        <section className="card">
          <label className="field">
            Başlık
            <input className="inp inp--lg" name="title" value={f.title} onChange={set('title')} maxLength={160} required />
          </label>
          <label className="field">
            Adres
            <div className="slug-row">
              <span className="muted">/{f.locale}/blog/</span>
              <input
                className="inp"
                name="slug"
                value={f.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setF((o) => ({ ...o, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }));
                }}
                maxLength={90}
              />
            </div>
          </label>
          <label className="field">
            Özet
            <textarea className="inp" name="excerpt" rows={2} value={f.excerpt} onChange={set('excerpt')} maxLength={400} />
          </label>
        </section>

        <section className="card">
          <div className="ed-bar">
            <div className="ed-tools" role="toolbar" aria-label="Biçimlendirme">
              <button type="button" onClick={() => line('## ', 'Ara başlık')} title="Ara başlık">H2</button>
              <button type="button" onClick={() => line('### ', 'Alt başlık')} title="Alt başlık">H3</button>
              <button type="button" onClick={() => wrap('**', '**', 'kalın')} title="Kalın"><strong>B</strong></button>
              <button type="button" onClick={() => wrap('*', '*', 'italik')} title="İtalik"><em>I</em></button>
              <button type="button" onClick={() => line('- ', 'madde')} title="Madde listesi">•</button>
              <button type="button" onClick={() => line('1. ', 'madde')} title="Numaralı liste">1.</button>
              <button type="button" onClick={() => line('> ', 'alıntı')} title="Alıntı">❝</button>
              <button type="button" onClick={() => wrap('[', '](/de/)', 'bağlantı metni')} title="Bağlantı">🔗</button>
            </div>
            <div className="seg seg--sm">
              <button type="button" className={!preview ? 'on' : ''} onClick={() => setPreview(false)}>Yaz</button>
              <button type="button" className={preview ? 'on' : ''} onClick={() => setPreview(true)}>Önizle</button>
            </div>
          </div>
          <textarea
            ref={bodyRef}
            className="inp ed-body"
            name="body"
            rows={24}
            value={f.body}
            onChange={set('body')}
            maxLength={60000}
            hidden={preview}
          />
          {preview ? (
            <div className="ed-preview">
              <h1 className="h1">{f.title}</h1>
              <Markdown source={f.body} className="prose" />
            </div>
          ) : null}
        </section>
      </div>

      <aside className="blog-side">
        <section className="card">
          <div className="card-head">
            <h2 className="h2">Yayın</h2>
            <span className={`chip ${published ? 'chip--ok' : ''}`}>{published ? 'Yayında' : 'Taslak'}</span>
          </div>
          <fieldset className="field lang-pick">
            <legend>Dil</legend>
            <div className="lang-opts">
              {Object.entries(LANG).map(([k, v]) => (
                <label key={k} className={`lang-opt${f.locale === k ? ' on' : ''}`}>
                  <input type="radio" name="locale" value={k} checked={f.locale === k} onChange={set('locale')} />
                  <Flag code={LANG_FLAG[k]} width={24} />
                  <span>{v}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <span>Tedavi</span>
            <Select name="category" value={f.category} onChange={(v) => setF((o) => ({ ...o, category: v }))} options={[['', '—'], ...Object.entries(CATS)]} ariaLabel="Tedavi" />
          </div>
          <div className="field">
            <span>Yayın tarihi</span>
            <DateTimePicker name="published_at" defaultValue={toLocal || ''} emptyLabel={published ? 'Yayın tarihi' : 'Yayınla’ya basınca'} />
          </div>
          <div className="actions">
            {published ? (
              <>
                <button className="btn btn--primary" type="submit" name="intent" value="save">Güncelle</button>
                <button className="btn btn--ghost" type="submit" name="intent" value="unpublish">Yayından kaldır</button>
              </>
            ) : (
              <>
                <button className="btn btn--gold" type="submit" name="intent" value="publish">Yayınla</button>
                <button className="btn btn--ghost" type="submit" name="intent" value="save">Taslak kaydet</button>
              </>
            )}
          </div>
          {published ? <a className="side-link" href={`/${post.locale}/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">Yazıyı görüntüle ↗</a> : null}
        </section>

        <section className="card">
          <div className="card-head"><h2 className="h2">SEO puanı</h2></div>
          <div className="score-box">
            <Ring score={sc.score} tone={sc.tone} />
            <ul className="score-list">
              {sc.items.map((i) => (
                <li key={i.key} className={i.pts >= i.max ? 'ok' : i.pts > 0 ? 'warn' : 'bad'}>
                  <span>{i.label}</span>
                  <small>{Math.round(i.pts)}/{i.max}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h2 className="h2">Arama görünümü</h2></div>
          <label className="field">
            Odak anahtar kelime
            <input className="inp" name="focus_keyword" value={f.focus_keyword} onChange={set('focus_keyword')} maxLength={80} />
          </label>
          <label className="field">
            SEO başlığı
            <input className="inp" name="meta_title" value={f.meta_title} onChange={set('meta_title')} maxLength={120} placeholder={f.title} />
            <span className={`len len--${tc.tone}`}>{tc.n} karakter · {tc.text}</span>
          </label>
          <label className="field">
            Meta açıklama
            <textarea className="inp" name="meta_description" rows={3} value={f.meta_description} onChange={set('meta_description')} maxLength={300} placeholder={f.excerpt} />
            <span className={`len len--${dc.tone}`}>{dc.n} karakter · {dc.text}</span>
          </label>
          <div className="serp serp--sm">
            <div className="serp-site"><img src="/icon-64.png" alt="" width="22" height="22" /><span><strong>Prof. Dr. Burak Kavlakoğlu</strong><small>{SITE} › {f.locale} › blog › {f.slug}</small></span></div>
            <div className="serp-title">{cut(shownTitle || 'Başlık', 62)}</div>
            <div className="serp-desc">{cut(shownDesc || '', 158)}</div>
          </div>
          <label className="check">
            <input type="checkbox" name="noindex" checked={f.noindex} onChange={set('noindex')} />
            <span>Google’da gösterme (noindex)</span>
          </label>
        </section>

        <section className="card">
          <div className="card-head"><h2 className="h2">Kapak görseli</h2></div>
          {post.cover_url && !removeCover ? <img className="cover-prev" src={post.cover_url} alt={f.cover_alt} /> : null}
          <label className="field">
            Görsel yükle
            <input className="inp" type="file" name="cover" accept="image/jpeg,image/png,image/webp" onChange={(e) => setCoverName(e.target.files?.[0]?.name || '')} />
            <small className="muted">JPG, PNG veya WebP · en fazla 5 MB</small>
          </label>
          <label className="field">
            Görsel açıklaması (alt)
            <input className="inp" name="cover_alt" value={f.cover_alt} onChange={set('cover_alt')} maxLength={200} />
          </label>
          {post.cover_url ? (
            <label className="check">
              <input type="checkbox" name="remove_cover" checked={removeCover} onChange={(e) => setRemoveCover(e.target.checked)} />
              <span>Kapak görselini kaldır</span>
            </label>
          ) : null}
        </section>
      </aside>
    </form>
  );
}
