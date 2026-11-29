import { legalContent, LEGAL_TITLES, LEGAL_UPDATED } from '@/lib/legal';

export default function LegalPage({ k, locale, settings }) {
  const blocks = legalContent(k, locale, settings);
  return (
    <section className="sec legal">
      <div className="wrap legal-wrap">
        <h1 className="h1 h1--sm">{LEGAL_TITLES[k][locale]}</h1>
        <p className="legal-upd">{LEGAL_UPDATED[locale]}</p>
        <div className="prose legal-body">
          {blocks.map((b, i) => (
            <div key={i}>
              {b.h ? <h2>{b.h}</h2> : null}
              {b.lines ? <p className="legal-lines">{b.lines.map((l, j) => <span key={j}>{l}<br /></span>)}</p> : null}
              {(b.p || []).map((t, j) => <p key={j}>{t}</p>)}
              {b.table ? (
                <div className="legal-tbl">
                  <table>
                    <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                    <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
