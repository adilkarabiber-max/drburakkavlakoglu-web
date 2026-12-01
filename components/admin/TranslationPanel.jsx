import Link from 'next/link';
import Flag from '@/components/Flag';

const LANG = { en: 'İngilizce', de: 'Almanca', sq: 'Arnavutça', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' };
const FLAG = { en: 'GB', de: 'DE', sq: 'AL', fr: 'FR', ru: 'RU', ar: 'SA' };
const STATUS = { requested: ['Çeviri bekliyor', 'chip--gold'], in_progress: ['Çeviri hazırlanıyor', 'chip--gold'], done: ['Çeviriler hazır', 'chip--ok'] };

// "Çeviriye gönder": Turkish article → queued for SEO editing + translation by the team
export default function TranslationPanel({ post, translations = [], action }) {
  if (post.locale !== 'tr') return null;
  const st = STATUS[post.translation_status];
  const targets = post.translation_targets?.length ? post.translation_targets : ['en'];
  return (
    <section className="card tx-panel">
      <div className="card-head">
        <h2 className="h2">Çeviri ve SEO</h2>
        {st ? <span className={`chip ${st[1]}`}>{st[0]}</span> : null}
      </div>
      {post.translation_status === 'requested' || post.translation_status === 'in_progress' ? (
        <>
          <p className="muted">Makale SEO düzenlemesi ve çeviri için sırada. Diller: {targets.map((l) => LANG[l]).join(', ')}.{post.translation_note ? ` Not: “${post.translation_note}”` : ''}</p>
          <form action={action}>
            <input type="hidden" name="id" value={post.id} />
            <input type="hidden" name="cancel" value="1" />
            <button className="btn btn--ghost" type="submit">Talebi geri al</button>
          </form>
        </>
      ) : (
        <form action={action} className="tx-form">
          <input type="hidden" name="id" value={post.id} />
          <p className="muted">Türkçe metni kaydettikten sonra çeviriye gönderin. Ekibimiz metni SEO açısından düzenleyip seçilen dillere çevirir; çeviriler taslak olarak eklenir, onayınızdan sonra yayınlanır.</p>
          <div className="tx-langs">
            {Object.keys(LANG).map((l) => (
              <label key={l} className="tx-lang">
                <input type="checkbox" name="targets" value={l} defaultChecked={targets.includes(l)} />
                <Flag code={FLAG[l]} width={18} />{LANG[l]}
              </label>
            ))}
          </div>
          <textarea className="inp" name="note" rows={2} maxLength={1000} placeholder="Ekibe not (isteğe bağlı) – ör. “Hedef kelime: tüp mide ameliyatı”" defaultValue="" />
          <button className="btn btn--primary" type="submit">{post.translation_status === 'done' ? 'Tekrar çeviriye gönder' : 'Çeviriye gönder'}</button>
        </form>
      )}
      {translations.length ? (
        <div className="tx-list">
          <strong>Çeviriler</strong>
          <ul>
            {translations.map((t) => (
              <li key={t.id}>
                <Flag code={FLAG[t.locale]} width={18} />
                <Link href={`/admin/blog/${t.id}`}>{t.title}</Link>
                <span className={`chip ${t.status === 'published' ? 'chip--ok' : ''}`}>{t.status === 'published' ? 'Yayında' : 'Taslak'}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
