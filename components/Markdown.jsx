// Small, safe Markdown renderer for blog posts (no HTML passthrough).
// Supports: ## / ### headings, paragraphs, - and 1. lists, > quotes, **bold**, *italic*, [text](link).

const SAFE_LINK = /^(https:\/\/|\/(?!\/)|#|mailto:)/i;

function inline(text, keyBase) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[2]) out.push(<strong key={k}>{m[2]}</strong>);
    else if (m[3]) out.push(<em key={k}>{m[3]}</em>);
    else if (m[4]) {
      const href = m[5];
      if (SAFE_LINK.test(href)) {
        const ext = /^https:\/\//i.test(href);
        out.push(
          <a key={k} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {m[4]}
          </a>,
        );
      } else out.push(m[4]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function headingId(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function parseBlocks(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) blocks.push({ t: 'p', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    let m;
    if ((m = line.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/))) {
      flushPara();
      flushList();
      blocks.push({ t: 'img', alt: m[1], src: m[2] });
    } else if ((m = line.match(/^(#{2,4})\s+(.+)$/))) {
      flushPara();
      flushList();
      blocks.push({ t: m[1].length === 2 ? 'h2' : 'h3', text: m[2].replace(/#+$/, '').trim() });
    } else if ((m = line.match(/^[-*]\s+(.+)$/))) {
      flushPara();
      if (!list || list.t !== 'ul') {
        flushList();
        list = { t: 'ul', items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^\d+[.)]\s+(.+)$/))) {
      flushPara();
      if (!list || list.t !== 'ol') {
        flushList();
        list = { t: 'ol', items: [] };
      }
      list.items.push(m[1]);
    } else if (/^\|.*\|$/.test(line)) {
      flushPara();
      flushList();
      const cells = line.slice(1, -1).split('|').map((c) => c.trim());
      const prev = blocks[blocks.length - 1];
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      if (prev && prev.t === 'table') prev.rows.push(cells);
      else blocks.push({ t: 'table', head: cells, rows: [] });
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flushPara();
      flushList();
      const prev = blocks[blocks.length - 1];
      if (prev && prev.t === 'quote') prev.text += ` ${m[1]}`;
      else blocks.push({ t: 'quote', text: m[1] });
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

export default function Markdown({ source, className = 'prose' }) {
  const blocks = parseBlocks(source);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        if (b.t === 'h2') return <h2 key={k} id={headingId(b.text)}>{inline(b.text, k)}</h2>;
        if (b.t === 'h3') return <h3 key={k}>{inline(b.text, k)}</h3>;
        if (b.t === 'img') return <figure key={k} className="prose-fig"><img src={b.src} alt={b.alt} loading="lazy" />{b.alt ? <figcaption>{b.alt}</figcaption> : null}</figure>;
        if (b.t === 'table') return <div key={k} className="prose-table"><table><thead><tr>{b.head.map((c, j) => <th key={j}>{inline(c, `${k}-h${j}`)}</th>)}</tr></thead><tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, q) => <td key={q}>{inline(c, `${k}-${j}-${q}`)}</td>)}</tr>)}</tbody></table></div>;
        if (b.t === 'quote') return <blockquote key={k}><p>{inline(b.text, k)}</p></blockquote>;
        if (b.t === 'ul' || b.t === 'ol') {
          const L = b.t;
          return <L key={k}>{b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}</L>;
        }
        return <p key={k}>{inline(b.text, k)}</p>;
      })}
    </div>
  );
}
