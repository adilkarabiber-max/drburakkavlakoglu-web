'use client';

import { useRef, useState } from 'react';
import Markdown from '@/components/Markdown';
import Flag from '@/components/Flag';
import DateTimePicker from '@/components/admin/DateTimePicker';
import { blogScore } from '@/lib/seo-score';
import { slugify } from '@/lib/blog';
import { titleCheck, descCheck } from '@/lib/seo-check';
import { SITE_URL } from '@/lib/i18n';
import { uploadBodyImage, queueAiTask, clearAiTasks } from '@/app/admin/blog/actions';
import { aiAssist } from '@/app/admin/blog/ai-actions';

const LANG = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', sq: 'Arnavutça', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' };
const LANG_FLAG = { tr: 'TR', en: 'GB', de: 'DE', sq: 'AL', fr: 'FR', ru: 'RU', ar: 'SA' };
const TEMPLATE = `Giriş paragrafı: odak anahtar kelimeyi burada kullanın ve okura makalede ne öğreneceğini söyleyin.\n\n## [Konu] nedir?\n\nKısa ve net bir tanım.\n\n## Kimler için uygundur?\n\n- Madde\n- Madde\n\n## Nasıl yapılır?\n\nAdım adım süreç.\n\n## İyileşme süreci\n\nİlk günler, ilk haftalar, uzun dönem.\n\n## Riskler ve dikkat edilmesi gerekenler\n\nDengeli ve dürüst bilgi.\n\n## Sık sorulan sorular\n\n### Soru 1?\n\nCevap.\n\n### Soru 2?\n\nCevap.\n\n> Bu makale genel bilgilendirme amaçlıdır; tanı ve tedavi için muayene gerekir.\n`;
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

const AI_TIME = '08:47';
const AI_LABEL = { draft: 'Taslak yaz', seo: 'SEO alanlarını doldur', improve: 'SEO puanını yükselt', rewrite: 'Seçili metni düzenle', translate: 'Çeviri' };
const AI_MODE = { short: 'kısalt', simple: 'sadeleştir', formal: 'akıcı yap' };

export default function BlogEditor({ action, post, toLocal, aiOn = false, claudeStart = false }) {
  const [f, setF] = useState({
    locale: post.locale || 'tr',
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
  const imgRef = useRef(null);
  const [imgBusy, setImgBusy] = useState(false);
  const [imgErr, setImgErr] = useState('');
  const [openHint, setOpenHint] = useState(null);
  const [ai, setAi] = useState({ busy: '', msg: '', err: '' });
  const [tx, setTx] = useState([]);
  const [queue, setQueue] = useState(Array.isArray(post.ai_tasks) ? post.ai_tasks : []);
  const runAi = async (task, extra = {}) => {
    if (ai.busy) return;
    if (!aiOn) {
      if (!post.id) { setAi({ busy: '', msg: '', err: 'Önce makaleyi kaydedin, sonra Claude’a görev verin.' }); return; }
      setAi({ busy: task, msg: '', err: '' });
      const q = await queueAiTask(post.id, task, extra);
      if (q?.error) { setAi({ busy: '', msg: '', err: q.error }); return; }
      setQueue(q.tasks || []);
      setAi({ busy: '', msg: `Görev sıraya alındı. Claude her sabah ${AI_TIME}’de girip yapar; sonuç onayınıza düşer.`, err: '' });
      return;
    }
    setAi({ busy: task, msg: '', err: '' });
    const r = await aiAssist(task, { ...f, cover_url: post.cover_url || null }, extra);
    if (r?.error) { setAi({ busy: '', msg: '', err: r.error }); return; }
    if (task === 'draft' || task === 'improve') {
      if (f.body.trim() && !window.confirm('Claude’un önerdiği metin mevcut metnin yerine geçsin mi?')) { setAi({ busy: '', msg: '', err: '' }); return; }
      setF((o) => ({ ...o, body: r.body }));
      setAi({ busy: '', msg: 'Metin güncellendi. Kaydetmeden önce okuyup kontrol edin.', err: '' });
    } else if (task === 'seo') {
      setF((o) => ({ ...o, ...Object.fromEntries(Object.entries(r.fields || {}).filter(([k, v]) => v && ['meta_title', 'meta_description', 'excerpt', 'focus_keyword'].includes(k))), ...(r.fields?.slug && !post.id ? { slug: r.fields.slug } : {}) }));
      setSlugTouched(true);
      setAi({ busy: '', msg: 'SEO alanları dolduruldu.', err: '' });
    } else if (task === 'rewrite') {
      const el = bodyRef.current;
      const { selectionStart: a, selectionEnd: b } = el;
      setF((o) => ({ ...o, body: o.body.slice(0, a) + r.text + o.body.slice(b) }));
      setAi({ busy: '', msg: 'Seçili metin düzenlendi.', err: '' });
    } else if (task === 'translate') {
      const ok = (r.made || []).filter((m) => m.ok).map((m) => LANG[m.l]);
      const bad = (r.made || []).filter((m) => !m.ok).map((m) => LANG[m.l]);
      setAi({ busy: '', msg: ok.length ? `${ok.join(', ')} taslak olarak oluşturuldu (Makaleler listesinde).` : '', err: bad.length ? `Oluşturulamadı: ${bad.join(', ')}` : '' });
    }
  };
  const rewriteSel = (mode) => {
    const el = bodyRef.current;
    if (!el || el.selectionStart === el.selectionEnd) { setAi({ busy: '', msg: '', err: 'Önce metinde düzenlenecek kısmı seçin.' }); return; }
    runAi('rewrite', { mode, text: f.body.slice(el.selectionStart, el.selectionEnd) });
  };
  const addImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const alt = window.prompt('Görsel açıklaması (alt metin) – görseli kısaca anlatın:', '') || '';
    setImgBusy(true);
    setImgErr('');
    const fd = new FormData();
    fd.append('file', file);
    const r = await uploadBodyImage(fd);
    setImgBusy(false);
    if (r?.error) { setImgErr(r.error); return; }
    const el = bodyRef.current;
    const pos = el ? el.selectionStart : f.body.length;
    const ins = `\n\n![${alt.replace(/[\[\]]/g, '')}](${r.url})\n\n`;
    setF((o) => ({ ...o, body: o.body.slice(0, pos) + ins + o.body.slice(pos) }));
  };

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
  // The chosen action is written into a hidden field on click, so it reaches the server even if the browser drops the clicked button from the form data.
  const intentRef = useRef(null);
  const pick = (v) => () => { if (intentRef.current) intentRef.current.value = v; };

  return (
    <form action={action} className="blog-ed">
      <input type="hidden" name="intent" ref={intentRef} defaultValue="save" />
      {post.id ? <input type="hidden" name="id" value={post.id} /> : null}
      <div className="blog-main">
        <details className="card ed-guide" open={!post.id}>
          <summary><strong>Makale nasıl girilir?</strong> <span className="muted">(4 adım)</span></summary>
          <ol>
            <li><b>Başlık</b> yazın. Adres kendiliğinden oluşur, değiştirmenize gerek yok.</li>
            <li><b>Metni</b> aşağıdaki büyük kutuya yazın ya da Word’den yapıştırın. Paragrafları boş satırla ayırmanız yeterli; ara başlık için satırı seçip <b>H2</b>’ye basabilirsiniz.</li>
            <li>Özet, SEO ve kapak alanlarını boş bırakabilirsiniz; ekibimiz doldurur.</li>
            <li><b>Onaya gönder</b>’e basın. Düzenlenip onaylandıktan sonra yayınlanır.</li>
          </ol>
        </details>
        {claudeStart && aiOn && !f.body.trim() ? (
          <section className="card ai-start">
            <h2 className="h2 ai-h"><img src="/logos/int/claude.svg" alt="" width="22" height="22" />Claude ile makale ekle</h2>
            <p className="muted">Başlığı ve odak anahtar kelimeyi yazın, dili seçin; Claude bir taslak hazırlasın. Taslağı okuyup düzenledikten sonra kaydedin.</p>
            <div className="ai-start-row">
              <input className="inp" placeholder="Başlık / konu (ör. Tüp mide ameliyatı sonrası beslenme)" value={f.title} onChange={set('title')} />
              <input className="inp" placeholder="Odak anahtar kelime" value={f.focus_keyword} onChange={set('focus_keyword')} />
              <button type="button" className="btn btn--claude" disabled={!f.title.trim() || !!ai.busy} onClick={async () => { await runAi('draft', { topic: f.title }); runAi('seo'); }}>{ai.busy ? 'Claude yazıyor…' : 'Taslağı oluştur'}</button>
            </div>
            {ai.err ? <p className="form-error" role="alert">{ai.err}</p> : null}
          </section>
        ) : null}
        <section className="card">
          <label className="field">
            Başlık
            <input className="inp inp--lg" name="title" value={f.title} onChange={set('title')} maxLength={160} required dir="auto" />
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
            {f.locale === 'ar' ? <small className="muted">Arapça başlıklarda adresi Latin harflerle yazın (ör. tikmim-almaida).</small> : null}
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
              <button type="button" onClick={() => imgRef.current?.click()} title="Görsel ekle" disabled={imgBusy}>{imgBusy ? '…' : '🖼'}</button>
              <button type="button" onClick={() => { if (!f.body.trim() || window.confirm('Mevcut metnin sonuna şablon eklensin mi?')) setF((o) => ({ ...o, body: (o.body.trim() ? `${o.body.trim()}\n\n` : '') + TEMPLATE })); }} title="Makale şablonu">Şablon</button>
              <input ref={imgRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={addImage} />
              <button type="button" onClick={() => wrap('[', `](/${f.locale}/)`, 'bağlantı metni')} title="Bağlantı">🔗</button>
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
            dir={f.locale === 'ar' ? 'rtl' : 'auto'}
          />
          {imgErr ? <p className="err">{imgErr}</p> : null}
          {preview ? (
            <div className="ed-preview">
              <h1 className="h1">{f.title}</h1>
              <Markdown source={f.body} className="prose" />
            </div>
          ) : null}
        </section>
        <div className="ed-seo-grid">
        <section className="card">
          <div className="card-head"><h2 className="h2">SEO puanı</h2></div>
          <div className="score-box">
            <Ring score={sc.score} tone={sc.tone} />
            <ul className="score-list">
              {sc.items.map((i) => (
                <li key={i.key} className={i.pts >= i.max ? 'ok' : i.pts > 0 ? 'warn' : 'bad'}>
                  <button type="button" className="score-row" onClick={() => setOpenHint(openHint === i.key ? null : i.key)} disabled={i.pts >= i.max} aria-expanded={openHint === i.key}>
                    <span>{i.label}</span>
                    <small>{Math.round(i.pts)}/{i.max}</small>
                  </button>
                  {i.pts < i.max && openHint === i.key ? <p className="score-hint">{i.hint}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>

          <div className="ed-seo-col">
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
          </div>
        </div>
      </div>

      <aside className="blog-side">
        <section className="card pub-card">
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
          <input type="hidden" name="category" value={f.category} />
          <div className="field">
            <span>Yayın tarihi</span>
            <DateTimePicker name="published_at" defaultValue={toLocal || ''} emptyLabel={published ? 'Yayın tarihi' : 'Yayınla’ya basınca'} />
          </div>
          <div className="actions">
            {published ? (
              <>
                <button className="btn btn--primary" type="submit" onClick={pick('save')}>Güncelle</button>
                <button className="btn btn--ghost" type="submit" onClick={pick('unpublish')}>Yayından kaldır</button>
              </>
            ) : (
              <>
                <button className="btn btn--gold" type="submit" onClick={pick('submit')}>Onaya gönder</button>
                <button
                  className="btn btn--ghost"
                  type="submit"
                  onClick={(e) => {
                    if (!window.confirm('Bu makale onaya gönderilmeden doğrudan sitede yayınlanacak. Emin misiniz?\n\nOnay için “Onaya gönder” butonunu kullanın.')) { e.preventDefault(); return; }
                    pick('publish')();
                  }}
                >
                  Onaysız yayınla
                </button>
                <button className="btn btn--ghost" type="submit" onClick={pick('save')}>Taslak kaydet</button>
              </>
            )}
          </div>
          {published ? <a className="side-link" href={`/${post.locale}/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">Yazıyı görüntüle ↗</a> : null}
        </section>
        <section className={`card ai-card${aiOn ? '' : ' ai-card--off'}`}>
          <div className="card-head">
            <h2 className="h2 ai-h"><img src="/logos/int/claude.svg" alt="" width="22" height="22" />Claude asistan</h2>
            <span className="chip chip--ok">{aiOn ? 'Bağlı' : 'Bağlı · adilkarabiber'}</span>
          </div>
          {!aiOn ? <p className="muted ai-note">Aşağıdan görev verin; Claude <b>her gün saat {AI_TIME}’de</b> (İstanbul saati) girip sıradaki görevleri yapar ve makaleyi onayınıza gönderir.</p> : null}
          {!aiOn && queue.length ? (
            <div className="ai-queue">
              <span>Sıradaki görevler · yarın {AI_TIME}</span>
              <ul>{queue.map((q, i) => <li key={i}>{AI_LABEL[q.task] || q.task}{q.targets?.length ? ` (${q.targets.map((x) => x.toUpperCase()).join(', ')})` : ''}{q.mode ? ` – ${AI_MODE[q.mode] || q.mode}` : ''}</li>)}</ul>
              <button type="button" className="linkish" onClick={async () => { const r = await clearAiTasks(post.id); if (!r?.error) setQueue([]); }}>Sırayı temizle</button>
            </div>
          ) : null}
          <div className="ai-btns">
            <button type="button" className="btn btn--ghost" disabled={!!ai.busy} onClick={() => runAi('draft', { topic: f.title })}>{ai.busy === 'draft' ? 'Yazılıyor…' : 'Taslak yaz'}</button>
            <button type="button" className="btn btn--ghost" disabled={!!ai.busy} onClick={() => runAi('seo')}>{ai.busy === 'seo' ? 'Hazırlanıyor…' : 'SEO alanlarını doldur'}</button>
            <button type="button" className="btn btn--ghost" disabled={!!ai.busy || !f.body.trim()} onClick={() => runAi('improve', { missing: sc.items.filter((i) => i.pts < i.max).map((i) => i.label) })}>{ai.busy === 'improve' ? 'Düzenleniyor…' : 'SEO puanını yükselt'}</button>
          </div>
          <div className="ai-sub">
            <span>Seçili metin</span>
            <div className="ai-chips">
              <button type="button" disabled={!!ai.busy} onClick={() => rewriteSel('short')}>Kısalt</button>
              <button type="button" disabled={!!ai.busy} onClick={() => rewriteSel('simple')}>Sadeleştir</button>
              <button type="button" disabled={!!ai.busy} onClick={() => rewriteSel('formal')}>Akıcı yap</button>
            </div>
          </div>
          <div className="ai-sub">
            <span>Diğer dillere çevir (taslak)</span>
            <div className="ai-chips">
              {Object.keys(LANG).filter((l) => l !== f.locale).map((l) => (
                <label key={l} className={`ai-lang${tx.includes(l) ? ' on' : ''}`}>
                  <input type="checkbox" disabled={!!ai.busy} checked={tx.includes(l)} onChange={(e) => setTx((o) => (e.target.checked ? [...o, l] : o.filter((x) => x !== l)))} />
                  <Flag code={LANG_FLAG[l]} width={18} />{l.toUpperCase()}
                </label>
              ))}
            </div>
            <button type="button" className="btn btn--ghost" disabled={!!ai.busy || !tx.length || !f.body.trim()} onClick={() => runAi('translate', { targets: tx })}>{ai.busy === 'translate' ? 'Çevriliyor…' : 'Çevir'}</button>
          </div>
          {ai.msg ? <p className="note-ok" role="status">{ai.msg}</p> : null}
          {ai.err ? <p className="form-error" role="alert">{ai.err}</p> : null}
          <p className="hint">Claude’un yazdıkları otomatik yayınlanmaz; her şey önce “Onay Bekleyenler”e düşer.</p>
        </section>

      </aside>
    </form>
  );
}
