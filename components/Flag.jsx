// Small inline SVG flags (emoji flags do not render on Windows).
// Drawn on a 24×16 grid; national emblems are simplified so they stay legible at ~20px.

const H = (cols, w) => {
  const total = (w || cols.map(() => 1)).reduce((a, b) => a + b, 0);
  let y = 0;
  return cols.map((c, i) => {
    const h = (16 * (w ? w[i] : 1)) / total;
    const el = <rect key={i} y={y} width="24" height={h + 0.05} fill={c} />;
    y += h;
    return el;
  });
};
const V = (cols, w) => {
  const total = (w || cols.map(() => 1)).reduce((a, b) => a + b, 0);
  let x = 0;
  return cols.map((c, i) => {
    const wd = (24 * (w ? w[i] : 1)) / total;
    const el = <rect key={i} x={x} width={wd + 0.05} height="16" fill={c} />;
    x += wd;
    return el;
  });
};
const NORDIC = (bg, cross, inner) => (
  <>
    <rect width="24" height="16" fill={bg} />
    <rect x="6.5" width="4" height="16" fill={cross} />
    <rect y="6" width="24" height="4" fill={cross} />
    {inner ? (
      <>
        <rect x="7.5" width="2" height="16" fill={inner} />
        <rect y="7" width="24" height="2" fill={inner} />
      </>
    ) : null}
  </>
);
const STAR = (cx, cy, r, fill) => {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
};
const DOT = (cx, cy, r, fill) => <circle cx={cx} cy={cy} r={r} fill={fill} />;

const FLAGS = {
  DE: () => H(['#000', '#DD0000', '#FFCE00']),
  AT: () => H(['#C8102E', '#FFF', '#C8102E']),
  CH: () => (
    <>
      <rect width="24" height="16" fill="#DA291C" />
      <rect x="10.5" y="3" width="3" height="10" fill="#FFF" />
      <rect x="7" y="6.5" width="10" height="3" fill="#FFF" />
    </>
  ),
  TR: () => (
    <>
      <rect width="24" height="16" fill="#E30A17" />
      <circle cx="9" cy="8" r="4" fill="#FFF" />
      <circle cx="10" cy="8" r="3.2" fill="#E30A17" />
      {STAR(13.6, 8, 1.6, '#FFF')}
    </>
  ),
  GB: () => (
    <>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFF" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.2" />
      <rect x="10" width="4" height="16" fill="#FFF" />
      <rect y="6" width="24" height="4" fill="#FFF" />
      <rect x="10.8" width="2.4" height="16" fill="#C8102E" />
      <rect y="6.8" width="24" height="2.4" fill="#C8102E" />
    </>
  ),
  NL: () => H(['#AE1C28', '#FFF', '#21468B']),
  AL: () => (
    <>
      <rect width="24" height="16" fill="#E41E20" />
      <g transform="translate(4 0) scale(0.03125)" fill="#000">
        <path d="M204.9 99.5c-5 0-13.2 1.6-13 5.4-14-2.3-15.4 3.4-14.6 8.5q2.3-3 4.2-3.3 2.8-.4 5.8 1.5a23 23 0 0 1 5 4.4c-4.8 1.1-8.6.4-12.4-.3a18 18 0 0 1-6.1-2.5c-1.6-1.1-2.1-2.1-4.6-4.7-2.9-3-6-2.1-5 2.5 2.2 4.3 6 6.3 10.7 7 2.2.4 5.6 1.2 9.4 1.2s8.1-.5 10.5 0c-1.4.8-3 2.4-6.2 3s-8-2-11-2.6c.4 2.5 3.5 4.8 9.7 6 10.2 2.2 18.7 4 24.3 7s9.1 6.8 11.6 9.8c5 6 5.3 10.5 5.6 11.5 1 9.5-2.2 14.8-8.4 16.4-3 .8-8.5-.7-10.5-3-2-2.4-4-6.4-3.4-12.7.5-2.5 3.4-9 1-10.3a292 292 0 0 0-34.4-16c-2.7-1.1-5 2.5-5.8 4A54 54 0 0 1 129 107c-4.6-8.1-12.1 0-10.9 7.7 2.1 8.6 8.6 14.8 16.5 19.2 8 4.5 18.1 8.8 28.3 8.6 5.5 1 5.5 8.2-1.1 9.5-13 0-23.2-.2-32.9-9.6-7.4-6.7-11.5 1.3-9.4 5.8 3.6 14 23.6 18 43.8 13.4 7.8-1.3 3.1 7 .9 7.2-8.4 6-23.5 12-36.8-.1-6.1-4.7-10.2-.7-8 6 6 17.5 28.5 13.8 44 5.2 4-2.2 7.6 3 2.7 6.9-19.2 13.4-28.9 13.6-37.6 8.4-10.8-4.3-11.8 7.8-5.3 11.8 7.2 4.4 25.4 1 38.9-7.4 5.7-4.2 6 2.4 2.3 5-15.9 13.8-22.2 17.5-38.8 15.2-8.2-.6-8 9.5-1.6 13.5 8.8 5.4 26.1-3.6 39.5-14.7 5.6-3 6.6 2 3.8 7.8a57 57 0 0 1-23.3 19.2 29 29 0 0 1-19.5.7c-6.2-2.2-7 4.2-3.6 10 2 3.5 10.6 4.7 19.7 1.4 9.2-3.2 19-10.8 25.7-19.8 6-5.1 5.2 1.8 2.5 6.7-13.5 21.3-25.9 29.2-42.1 27.9-7.3-1.2-8.9 4.4-4.3 9.6 8 6.7 18.2 6.4 27-.2a751 751 0 0 0 30.8-32.6c5.5-4.4 7.3 0 5.7 9-1.5 5.1-5.2 10.5-15.3 14.5-7 4-1.8 9.4 3.4 9.5 2.9 0 8.7-3.3 13-8.3 5.9-6.5 6.2-11 9.5-21.1 3-5 8.4-2.7 8.4 2.5-2.6 10.2-4.8 12-10 16.2-5.1 4.7 3.4 6.3 6.3 4.4 8.3-5.6 11.3-12.8 14.1-19.4 2-4.8 7.8-2.5 5.1 5.3-6.4 18.5-17 25.8-35.5 29.6-1.9.3-3 1.4-2.4 3.6l7.5 7.5c-11.5 3.3-20.8 5.2-32.2 8.5L142 300.6c-1.5-3.4-2.2-8.7-10.4-5-5.7-2.6-8.2-1.6-11.4 1 4.5.1 6.5 1.3 8.3 3.4 2.3 6 7.6 6.6 13 5 3.5 2.9 5.4 5.2 9 8.2l-17.8-.6c-6.3-6.7-11.3-6.3-15.8-1-3.5.5-5 .5-7.3 4.7 3.7-1.5 6-2 7.7-.3 6.6 3.9 11 3 14.3 0l18.7 1.1c-2.3 2-5.6 3.1-8 5.2-9.7-2.8-14.7 1-16.4 8.8a18 18 0 0 0-1.4 10c1-3.2 2.5-5.9 5.3-7.6 8.6 2.2 11.8-1.3 12.3-6.5 4.2-3.4 10.5-4.1 14.6-7.6 4.9 1.6 7.2 2.6 12.1 4.1q2.5 8 12 6c7.7.3 6.3 3.4 7 5.9 2-3.6 2-7-2.8-10.3-1.7-4.6-5.5-6.7-10.4-4-4.7-1.3-5.9-3.2-10.5-4.6 11.7-3.7 20-4.5 31.8-8.3 3 2.8 5.2 4.8 8.2 7.2q2.5 1.6 4 0c7.3-10.6 10.6-20 17.4-27 2.6-2.9 6-6.8 9.6-7.8 1.8-.4 4-.2 5.5 1.4 1.4 1.6 2.6 4.4 2 8.7-.6 6.2-2 8.2-3.8 11.8s-3.9 6-6 8.8c-4.4 5.7-10.1 9-13.5 11.2-6.8 4.4-9.7 2.5-15 2.2-6.7.8-8.5 4.1-3 8.7a21 21 0 0 0 13.7 2.3c3.3-.6 7-4.8 9.8-7 3-3.6 8.1.6 4.7 4.7-6.3 7.5-12.6 12.4-20.3 12.3-8.2 1-6.7 5.7-1.3 7.9 9.8 4 18.6-3.5 23-8.5 3.5-3.7 6-3.9 5.3 2-3.4 10.5-8.1 14.6-15.7 15.1-6.2-.5-6.3 4.2-1.7 7.5 10.3 7 17.7-5 21.2-12.4 2.5-6.6 6.3-3.5 6.7 2 0 7.3-3.2 13.2-12 20.7 6.7 10.7 14.5 21.7 21.3 32.5l20.5-228.2-20.5-36c-2.1-2-9.3-10.5-11.2-11.7-.7-.7-1.1-1.2-.1-1.6s3.2-.8 4.8-1c-4.4-4.4-8-5.8-16.3-8.2 2-.8 4-.3 9.9-.6a32 32 0 0 0-14.4-11c4.5-3 5.3-3.3 9.8-7-7.7-.6-14.3-2-20.8-4a41 41 0 0 0-12.8-3.7m.7 9c4 0 6.6 1.4 6.6 3s-2.5 3.1-6.6 3.1-6.6-1.5-6.6-3.2 2.6-3 6.6-3z" />
        <path d="M204.9 99.5c-5 0-13.2 1.6-13 5.4-14-2.3-15.4 3.4-14.6 8.5q2.3-3 4.2-3.3 2.8-.4 5.8 1.5a23 23 0 0 1 5 4.4c-4.8 1.1-8.6.4-12.4-.3a18 18 0 0 1-6.1-2.5c-1.6-1.1-2.1-2.1-4.6-4.7-2.9-3-6-2.1-5 2.5 2.2 4.3 6 6.3 10.7 7 2.2.4 5.6 1.2 9.4 1.2s8.1-.5 10.5 0c-1.4.8-3 2.4-6.2 3s-8-2-11-2.6c.4 2.5 3.5 4.8 9.7 6 10.2 2.2 18.7 4 24.3 7s9.1 6.8 11.6 9.8c5 6 5.3 10.5 5.6 11.5 1 9.5-2.2 14.8-8.4 16.4-3 .8-8.5-.7-10.5-3-2-2.4-4-6.4-3.4-12.7.5-2.5 3.4-9 1-10.3a292 292 0 0 0-34.4-16c-2.7-1.1-5 2.5-5.8 4A54 54 0 0 1 129 107c-4.6-8.1-12.1 0-10.9 7.7 2.1 8.6 8.6 14.8 16.5 19.2 8 4.5 18.1 8.8 28.3 8.6 5.5 1 5.5 8.2-1.1 9.5-13 0-23.2-.2-32.9-9.6-7.4-6.7-11.5 1.3-9.4 5.8 3.6 14 23.6 18 43.8 13.4 7.8-1.3 3.1 7 .9 7.2-8.4 6-23.5 12-36.8-.1-6.1-4.7-10.2-.7-8 6 6 17.5 28.5 13.8 44 5.2 4-2.2 7.6 3 2.7 6.9-19.2 13.4-28.9 13.6-37.6 8.4-10.8-4.3-11.8 7.8-5.3 11.8 7.2 4.4 25.4 1 38.9-7.4 5.7-4.2 6 2.4 2.3 5-15.9 13.8-22.2 17.5-38.8 15.2-8.2-.6-8 9.5-1.6 13.5 8.8 5.4 26.1-3.6 39.5-14.7 5.6-3 6.6 2 3.8 7.8a57 57 0 0 1-23.3 19.2 29 29 0 0 1-19.5.7c-6.2-2.2-7 4.2-3.6 10 2 3.5 10.6 4.7 19.7 1.4 9.2-3.2 19-10.8 25.7-19.8 6-5.1 5.2 1.8 2.5 6.7-13.5 21.3-25.9 29.2-42.1 27.9-7.3-1.2-8.9 4.4-4.3 9.6 8 6.7 18.2 6.4 27-.2a751 751 0 0 0 30.8-32.6c5.5-4.4 7.3 0 5.7 9-1.5 5.1-5.2 10.5-15.3 14.5-7 4-1.8 9.4 3.4 9.5 2.9 0 8.7-3.3 13-8.3 5.9-6.5 6.2-11 9.5-21.1 3-5 8.4-2.7 8.4 2.5-2.6 10.2-4.8 12-10 16.2-5.1 4.7 3.4 6.3 6.3 4.4 8.3-5.6 11.3-12.8 14.1-19.4 2-4.8 7.8-2.5 5.1 5.3-6.4 18.5-17 25.8-35.5 29.6-1.9.3-3 1.4-2.4 3.6l7.5 7.5c-11.5 3.3-20.8 5.2-32.2 8.5L142 300.6c-1.5-3.4-2.2-8.7-10.4-5-5.7-2.6-8.2-1.6-11.4 1 4.5.1 6.5 1.3 8.3 3.4 2.3 6 7.6 6.6 13 5 3.5 2.9 5.4 5.2 9 8.2l-17.8-.6c-6.3-6.7-11.3-6.3-15.8-1-3.5.5-5 .5-7.3 4.7 3.7-1.5 6-2 7.7-.3 6.6 3.9 11 3 14.3 0l18.7 1.1c-2.3 2-5.6 3.1-8 5.2-9.7-2.8-14.7 1-16.4 8.8a18 18 0 0 0-1.4 10c1-3.2 2.5-5.9 5.3-7.6 8.6 2.2 11.8-1.3 12.3-6.5 4.2-3.4 10.5-4.1 14.6-7.6 4.9 1.6 7.2 2.6 12.1 4.1q2.5 8 12 6c7.7.3 6.3 3.4 7 5.9 2-3.6 2-7-2.8-10.3-1.7-4.6-5.5-6.7-10.4-4-4.7-1.3-5.9-3.2-10.5-4.6 11.7-3.7 20-4.5 31.8-8.3 3 2.8 5.2 4.8 8.2 7.2q2.5 1.6 4 0c7.3-10.6 10.6-20 17.4-27 2.6-2.9 6-6.8 9.6-7.8 1.8-.4 4-.2 5.5 1.4 1.4 1.6 2.6 4.4 2 8.7-.6 6.2-2 8.2-3.8 11.8s-3.9 6-6 8.8c-4.4 5.7-10.1 9-13.5 11.2-6.8 4.4-9.7 2.5-15 2.2-6.7.8-8.5 4.1-3 8.7a21 21 0 0 0 13.7 2.3c3.3-.6 7-4.8 9.8-7 3-3.6 8.1.6 4.7 4.7-6.3 7.5-12.6 12.4-20.3 12.3-8.2 1-6.7 5.7-1.3 7.9 9.8 4 18.6-3.5 23-8.5 3.5-3.7 6-3.9 5.3 2-3.4 10.5-8.1 14.6-15.7 15.1-6.2-.5-6.3 4.2-1.7 7.5 10.3 7 17.7-5 21.2-12.4 2.5-6.6 6.3-3.5 6.7 2 0 7.3-3.2 13.2-12 20.7 6.7 10.7 14.5 21.7 21.3 32.5l20.5-228.2-20.5-36c-2.1-2-9.3-10.5-11.2-11.7-.7-.7-1.1-1.2-.1-1.6s3.2-.8 4.8-1c-4.4-4.4-8-5.8-16.3-8.2 2-.8 4-.3 9.9-.6a32 32 0 0 0-14.4-11c4.5-3 5.3-3.3 9.8-7-7.7-.6-14.3-2-20.8-4a41 41 0 0 0-12.8-3.7m.7 9c4 0 6.6 1.4 6.6 3s-2.5 3.1-6.6 3.1-6.6-1.5-6.6-3.2 2.6-3 6.6-3z" transform="matrix(-1 0 0 1 512 0)" />
      </g>
    </>
  ),
  AD: () => (
    <>
      {V(['#10069F', '#FEDF00', '#D0103A'], [1, 1.1, 1])}
      <rect x="10.4" y="6" width="3.2" height="4" rx=".6" fill="#C7B37F" />
    </>
  ),
  AM: () => H(['#D90012', '#0033A0', '#F2A800']),
  AZ: () => (
    <>
      {H(['#00B5E2', '#EF3340', '#509E2F'])}
      <circle cx="11.2" cy="8" r="2" fill="#FFF" />
      <circle cx="11.8" cy="8" r="1.6" fill="#EF3340" />
      {STAR(13.8, 8, 0.9, '#FFF')}
    </>
  ),
  BY: () => (
    <>
      {H(['#C8313E', '#4AA657'], [2, 1])}
      <rect width="3" height="16" fill="#FFF" />
      <rect x="1" width="1" height="16" fill="#C8313E" />
    </>
  ),
  BE: () => V(['#000', '#FDDA24', '#EF3340']),
  BA: () => (
    <>
      <rect width="24" height="16" fill="#002395" />
      <path d="M6 0h12v16z" fill="#FECB00" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{STAR(4.6 + i * 2.1, 0.9 + i * 2.6, 0.8, '#FFF')}</g>)}
    </>
  ),
  BG: () => H(['#FFF', '#00966E', '#D62612']),
  HR: () => (
    <>
      {H(['#FF0000', '#FFF', '#171796'])}
      <rect x="10" y="4.5" width="4" height="5" fill="#FFF" stroke="#FF0000" strokeWidth=".4" />
      <rect x="10" y="4.5" width="1.33" height="1.25" fill="#FF0000" />
      <rect x="12.66" y="4.5" width="1.34" height="1.25" fill="#FF0000" />
      <rect x="11.33" y="5.75" width="1.33" height="1.25" fill="#FF0000" />
      <rect x="10" y="7" width="1.33" height="1.25" fill="#FF0000" />
      <rect x="12.66" y="7" width="1.34" height="1.25" fill="#FF0000" />
      <rect x="11.33" y="8.25" width="1.33" height="1.25" fill="#FF0000" />
    </>
  ),
  CY: () => (
    <>
      <rect width="24" height="16" fill="#FFF" />
      <path d="M6.5 7.2c1.6-.9 3.8-1.6 6-1.8 1.6-.2 3.3-.7 4.8-1.4-.6 1.2-1.6 2-2.6 2.4.8.6 1 1.4.6 2.2-1.6.2-3 .9-4.6 1.1-1.8.2-3.2-.6-4.2-2.5z" fill="#D57800" />
      <path d="M8.5 11.6c1.4.9 2.6 1 3.5.6M15.5 11.6c-1.4.9-2.6 1-3.5.6" stroke="#4E5B31" strokeWidth=".7" fill="none" />
    </>
  ),
  CZ: () => (
    <>
      {H(['#FFF', '#D7141A'])}
      <path d="M0 0l12 8-12 8z" fill="#11457E" />
    </>
  ),
  DK: () => NORDIC('#C8102E', '#FFF'),
  EE: () => H(['#0072CE', '#000', '#FFF']),
  FI: () => NORDIC('#FFF', '#002F6C'),
  FR: () => V(['#0055A4', '#FFF', '#EF4135']),
  GE: () => (
    <>
      <rect width="24" height="16" fill="#FFF" />
      <rect x="10.4" width="3.2" height="16" fill="#FF0000" />
      <rect y="6.4" width="24" height="3.2" fill="#FF0000" />
      {[[5, 3.2], [19, 3.2], [5, 12.8], [19, 12.8]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect x={x - 0.4} y={y - 1.4} width=".8" height="2.8" fill="#FF0000" />
          <rect x={x - 1.4} y={y - 0.4} width="2.8" height=".8" fill="#FF0000" />
        </g>
      ))}
    </>
  ),
  GR: () => (
    <>
      {H(['#0D5EAF', '#FFF', '#0D5EAF', '#FFF', '#0D5EAF', '#FFF', '#0D5EAF', '#FFF', '#0D5EAF'])}
      <rect width="8.9" height="8.9" fill="#0D5EAF" />
      <rect x="3.55" width="1.8" height="8.9" fill="#FFF" />
      <rect y="3.55" width="8.9" height="1.8" fill="#FFF" />
    </>
  ),
  HU: () => H(['#CE2939', '#FFF', '#477050']),
  IS: () => NORDIC('#02529C', '#FFF', '#DC1E35'),
  IE: () => V(['#169B62', '#FFF', '#FF883E']),
  IT: () => V(['#009246', '#FFF', '#CE2B37']),
  XK: () => (
    <>
      <rect width="24" height="16" fill="#244AA5" />
      <path d="M9 7.2l2.4-1.2 2.2.6 1.6-.4.9 1.8-.6 2.6-2.4 1.6-2.2-.4-1.4-1.6z" fill="#D0A650" />
      {[7.6, 9.4, 11.2, 13, 14.8, 16.6].map((x, i) => <g key={x}>{STAR(x, 4.4 - (i === 0 || i === 5 ? 0 : i === 1 || i === 4 ? 0.6 : 0.9), 0.7, '#FFF')}</g>)}
    </>
  ),
  LV: () => H(['#9E3039', '#FFF', '#9E3039'], [2, 1, 2]),
  LI: () => (
    <>
      {H(['#002B7F', '#CE1126'])}
      <path d="M4 5.6l.7-1.6.8 1 .8-1 .7 1.6z" fill="#FFD83D" />
    </>
  ),
  LT: () => H(['#FDB913', '#006A44', '#C1272D']),
  LU: () => H(['#EF3340', '#FFF', '#00A3E0']),
  MT: () => (
    <>
      {V(['#FFF', '#CF142B'])}
      <rect x="1.6" y="1.6" width="2.4" height="2.4" fill="#A0A0A0" />
    </>
  ),
  MD: () => (
    <>
      {V(['#0046AE', '#FFD200', '#CC092F'])}
      <path d="M10.6 5.6h2.8v3.6l-1.4 1.4-1.4-1.4z" fill="#B07E3E" />
    </>
  ),
  MC: () => H(['#CE1126', '#FFF']),
  ME: () => (
    <>
      <rect width="24" height="16" fill="#D3AE3B" />
      <rect x="1" y="1" width="22" height="14" fill="#C40308" />
      <path d="M12 4.4l2.6 1.2-.6 2.6 1.4 1.6-3.4 2-3.4-2 1.4-1.6-.6-2.6z" fill="#D3AE3B" />
    </>
  ),
  MK: () => (
    <>
      <rect width="24" height="16" fill="#D20000" />
      <path d="M0 0h3.6L12 7 8.4 0h7.2L12 7l8.4-7H24v2.4L13 8l11 5.6V16h-3.6L12 9l3.6 7H8.4L12 9l-8.4 7H0v-2.4L11 8 0 2.4z" fill="#FFE600" />
      <circle cx="12" cy="8" r="2.2" fill="#FFE600" stroke="#D20000" strokeWidth=".5" />
    </>
  ),
  NO: () => NORDIC('#BA0C2F', '#FFF', '#00205B'),
  PL: () => H(['#FFF', '#DC143C']),
  PT: () => (
    <>
      {V(['#006600', '#FF0000'], [2, 3])}
      <circle cx="9.6" cy="8" r="3" fill="#FFE900" />
      <path d="M8.3 6.4h2.6v2.6a1.3 1.3 0 0 1-2.6 0z" fill="#FFF" stroke="#FF0000" strokeWidth=".5" />
    </>
  ),
  RO: () => V(['#002B7F', '#FCD116', '#CE1126']),
  RU: () => H(['#FFF', '#0039A6', '#D52B1E']),
  SM: () => (
    <>
      {H(['#FFF', '#5EB6E4'])}
      <path d="M10.8 5.6h2.4v3.2l-1.2 1.4-1.2-1.4z" fill="#F1BF31" />
    </>
  ),
  RS: () => (
    <>
      {H(['#C6363C', '#0C4076', '#FFF'])}
      <path d="M6 4.4h3.4v4.6L7.7 10.6 6 9z" fill="#C6363C" stroke="#EDB92E" strokeWidth=".4" />
    </>
  ),
  SK: () => (
    <>
      {H(['#FFF', '#0B4EA2', '#EE1C25'])}
      <path d="M5.4 3.6h5v5.2c0 1.6-1.2 2.6-2.5 3.4-1.3-.8-2.5-1.8-2.5-3.4z" fill="#EE1C25" stroke="#FFF" strokeWidth=".5" />
      <rect x="7.6" y="4.6" width=".6" height="4.6" fill="#FFF" />
      <rect x="6.6" y="5.6" width="2.6" height=".6" fill="#FFF" />
      <rect x="6.2" y="7" width="3.4" height=".6" fill="#FFF" />
    </>
  ),
  SI: () => (
    <>
      {H(['#FFF', '#005DA4', '#ED1C24'])}
      <path d="M5.2 3.2h3.6v3.6c0 1.2-.9 2-1.8 2.4-.9-.4-1.8-1.2-1.8-2.4z" fill="#005DA4" stroke="#ED1C24" strokeWidth=".4" />
      <path d="M5.6 7l.9-1.4.5.8.5-.8.9 1.4z" fill="#FFF" />
    </>
  ),
  ES: () => (
    <>
      {H(['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1])}
      <rect x="5.4" y="5.6" width="2.6" height="3.2" rx=".4" fill="#AA151B" />
    </>
  ),
  SE: () => NORDIC('#006AA7', '#FECC02'),
  UA: () => H(['#0057B7', '#FFD700']),
  VA: () => (
    <>
      {V(['#FFE000', '#FFF'])}
      <path d="M16.2 6l1.6 2.6M19.4 6l-1.6 2.6" stroke="#B8A04B" strokeWidth=".7" />
      <path d="M17 4.6h1.6l-.3 1.2h-1z" fill="#B8A04B" />
    </>
  ),
  US: () => (
    <>
      {H(['#B22234', '#FFF', '#B22234', '#FFF', '#B22234', '#FFF', '#B22234', '#FFF', '#B22234', '#FFF', '#B22234', '#FFF', '#B22234'])}
      <rect width="10.4" height="8.6" fill="#3C3B6E" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <g key={`${r}${c}`}>{DOT(1.2 + c * 2 + (r % 2), 1.2 + r * 2, 0.45, '#FFF')}</g>))}
    </>
  ),
  // ---- Further countries (simplified emblems) ----
  CA: () => (
    <>
      {V(['#D52B1E', '#FFF', '#D52B1E'], [1, 2, 1])}
      <path d="M12 3.6l.9 1.9 1-.5-.3 2.3 1.3-1.2.4.9 1.3-.3-.5 1.4.6.4-2.4 1.9.2.9-2.1-.3V12h-.8v-1.8l-2.1.3.2-.9-2.4-1.9.6-.4-.5-1.4 1.3.3.4-.9 1.3 1.2-.3-2.3 1 .5z" fill="#D52B1E" />
    </>
  ),
  SA: () => (
    <>
      <rect width="24" height="16" fill="#006C35" />
      <path d="M6 6.2h12M6.5 7.6h11" stroke="#FFF" strokeWidth=".7" strokeDasharray="1.2 .6" />
      <path d="M7 11h9.5l1-.8" stroke="#FFF" strokeWidth=".7" fill="none" />
    </>
  ),
  AE: () => (
    <>
      {H(['#00732F', '#FFF', '#000'])}
      <rect width="6.5" height="16" fill="#FF0000" />
    </>
  ),
  QA: () => (
    <>
      <rect width="24" height="16" fill="#8A1538" />
      <path d="M0 0h7l2 .9-2 .9 2 .9-2 .9 2 .9-2 .9 2 .9-2 .9 2 .9-2 .9 2 .9-2 .9 2 .9-2 .9 2 .9-2 .9H0z" fill="#FFF" />
    </>
  ),
  KW: () => (
    <>
      {H(['#007A3D', '#FFF', '#CE1126'])}
      <path d="M0 0l6 5.3v5.4L0 16z" fill="#000" />
    </>
  ),
  BH: () => (
    <>
      <rect width="24" height="16" fill="#CE1126" />
      <path d="M0 0h6l2.5 .8L6 1.6l2.5.8L6 3.2l2.5.8L6 4.8l2.5.8L6 6.4l2.5.8L6 8l2.5.8L6 9.6l2.5.8L6 11.2l2.5.8L6 12.8l2.5.8L6 14.4l2.5.8L6 16H0z" fill="#FFF" />
    </>
  ),
  OM: () => (
    <>
      {H(['#FFF', '#DB161B', '#008000'])}
      <rect width="7" height="16" fill="#DB161B" />
      <path d="M2.2 2.2l2.6 2.6M4.8 2.2L2.2 4.8M3.5 1.6v3.8" stroke="#FFF" strokeWidth=".6" />
    </>
  ),
  IQ: () => (
    <>
      {H(['#CE1126', '#FFF', '#000'])}
      <path d="M8 9.2h8" stroke="#007A3D" strokeWidth="1.1" strokeDasharray="1.6 .8" />
    </>
  ),
  IR: () => (
    <>
      {H(['#239F40', '#FFF', '#DA0000'])}
      <circle cx="12" cy="8" r="1.6" fill="none" stroke="#DA0000" strokeWidth=".7" />
      <rect x="11.7" y="6.2" width=".6" height="3.6" fill="#DA0000" />
    </>
  ),
  IL: () => (
    <>
      <rect width="24" height="16" fill="#FFF" />
      <rect y="1.6" width="24" height="2" fill="#0038B8" />
      <rect y="12.4" width="24" height="2" fill="#0038B8" />
      <path d="M12 5.2l2.4 4.2H9.6zM12 10.8L9.6 6.6h4.8z" fill="none" stroke="#0038B8" strokeWidth=".6" />
    </>
  ),
  JO: () => (
    <>
      {H(['#000', '#FFF', '#007A3D'])}
      <path d="M0 0l11 8-11 8z" fill="#CE1126" />
      {STAR(3.6, 8, 1.1, '#FFF')}
    </>
  ),
  LB: () => (
    <>
      {H(['#ED1C24', '#FFF', '#ED1C24'], [1, 2, 1])}
      <path d="M12 4.6l2.6 4.6h-1.4l1.3 1.6H9.5l1.3-1.6H9.4z" fill="#00A651" />
      <rect x="11.6" y="10.8" width=".8" height="1" fill="#00A651" />
    </>
  ),
  SY: () => (
    <>
      {H(['#CE1126', '#FFF', '#000'])}
      {STAR(9, 8, 1.3, '#007A3D')}
      {STAR(15, 8, 1.3, '#007A3D')}
    </>
  ),
  EG: () => (
    <>
      {H(['#CE1126', '#FFF', '#000'])}
      <path d="M12 5.8l1.4 1.2-.4 2.4h-2l-.4-2.4z" fill="#C09300" />
    </>
  ),
  MA: () => (
    <>
      <rect width="24" height="16" fill="#C1272D" />
      <path d="M12 4.6l1 3.1h3.2l-2.6 1.9 1 3.1-2.6-1.9-2.6 1.9 1-3.1-2.6-1.9H11z" fill="none" stroke="#006233" strokeWidth=".7" />
    </>
  ),
  DZ: () => (
    <>
      {V(['#006633', '#FFF'])}
      <circle cx="12" cy="8" r="3.4" fill="#D21034" />
      <circle cx="12.9" cy="8" r="2.8" fill="#FFF" />
      {STAR(13.6, 8, 1.4, '#D21034')}
    </>
  ),
  TN: () => (
    <>
      <rect width="24" height="16" fill="#E70013" />
      <circle cx="12" cy="8" r="4" fill="#FFF" />
      <circle cx="12.3" cy="8" r="2.8" fill="#E70013" />
      <circle cx="13" cy="8" r="2.3" fill="#FFF" />
      {STAR(13.1, 8, 1.4, '#E70013')}
    </>
  ),
  LY: () => (
    <>
      {H(['#E70013', '#000', '#239E46'], [1, 2, 1])}
      <circle cx="11.4" cy="8" r="2.2" fill="#FFF" />
      <circle cx="12" cy="8" r="1.8" fill="#000" />
      {STAR(13.4, 8, 0.9, '#FFF')}
    </>
  ),
  KZ: () => (
    <>
      <rect width="24" height="16" fill="#00AFCA" />
      <circle cx="12" cy="7" r="2.4" fill="#FEC50C" />
      <path d="M8.8 11c1-.8 2-.9 3.2-.9s2.2.1 3.2.9" stroke="#FEC50C" strokeWidth=".8" fill="none" />
      <rect x="1.4" y="2" width=".9" height="12" fill="#FEC50C" opacity=".85" />
    </>
  ),
  UZ: () => (
    <>
      {H(['#0099B5', '#FFF', '#1EB53A'])}
      <rect y="5.1" width="24" height=".5" fill="#CE1126" />
      <rect y="10.4" width="24" height=".5" fill="#CE1126" />
      <circle cx="3.4" cy="2.7" r="1.6" fill="#FFF" />
      <circle cx="4" cy="2.7" r="1.4" fill="#0099B5" />
    </>
  ),
  TM: () => (
    <>
      <rect width="24" height="16" fill="#00843D" />
      <rect x="3.2" width="3.4" height="16" fill="#D22630" />
      <path d="M3.6 2v12M6.2 2v12" stroke="#FFB81C" strokeWidth=".4" strokeDasharray=".8 .8" />
      <circle cx="10.4" cy="4.2" r="1.8" fill="#FFF" />
      <circle cx="11" cy="4" r="1.6" fill="#00843D" />
    </>
  ),
  KG: () => (
    <>
      <rect width="24" height="16" fill="#E8112D" />
      <circle cx="12" cy="8" r="3.6" fill="#FFEF00" />
      <circle cx="12" cy="8" r="2" fill="#E8112D" />
      <path d="M10.6 7.2h2.8M10.6 8.8h2.8" stroke="#FFEF00" strokeWidth=".4" />
    </>
  ),
  TJ: () => (
    <>
      {H(['#CC0000', '#FFF', '#006600'], [2, 3, 2])}
      <path d="M10.2 9h3.6l-.4-1.2-1.4-1-1.4 1z" fill="#F8C300" />
    </>
  ),
  AF: () => (
    <>
      {V(['#000', '#BE0000', '#007A36'])}
      <circle cx="12" cy="8" r="2.4" fill="none" stroke="#FFF" strokeWidth=".6" />
      <rect x="11.2" y="7" width="1.6" height="1.6" fill="#FFF" />
    </>
  ),
  IN: () => (
    <>
      {H(['#FF9933', '#FFF', '#138808'])}
      <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth=".5" />
      <circle cx="12" cy="8" r=".4" fill="#000080" />
    </>
  ),
  PK: () => (
    <>
      <rect width="24" height="16" fill="#01411C" />
      <rect width="6" height="16" fill="#FFF" />
      <circle cx="15" cy="8" r="4" fill="#FFF" />
      <circle cx="16.2" cy="7.2" r="3.4" fill="#01411C" />
      {STAR(17.4, 6, 1.3, '#FFF')}
    </>
  ),
  BD: () => (
    <>
      <rect width="24" height="16" fill="#006A4E" />
      <circle cx="10.6" cy="8" r="4.2" fill="#F42A41" />
    </>
  ),
  CN: () => (
    <>
      <rect width="24" height="16" fill="#EE1C25" />
      {STAR(4.2, 4, 2.4, '#FFFF00')}
      {STAR(8.2, 1.8, 0.8, '#FFFF00')}
      {STAR(9.8, 3.6, 0.8, '#FFFF00')}
      {STAR(9.8, 6.2, 0.8, '#FFFF00')}
      {STAR(8.2, 7.8, 0.8, '#FFFF00')}
    </>
  ),
  JP: () => (
    <>
      <rect width="24" height="16" fill="#FFF" />
      <circle cx="12" cy="8" r="4.8" fill="#BC002D" />
    </>
  ),
  KR: () => (
    <>
      <rect width="24" height="16" fill="#FFF" />
      <circle cx="12" cy="8" r="3.6" fill="#0047A0" />
      <path d="M8.4 8a3.6 3.6 0 017.2 0 1.8 1.8 0 01-3.6 0 1.8 1.8 0 00-3.6 0z" fill="#CD2E3A" />
      <path d="M3.6 3.4l2.6-1.8M4.2 4.2l2.6-1.8M17.8 11.6l2.6 1.8M17.2 12.4l2.6 1.8M3.6 12.6l2.6 1.8M17.8 4.4l2.6-1.8" stroke="#000" strokeWidth=".6" />
    </>
  ),
  ID: () => H(['#FF0000', '#FFF']),
  MY: () => (
    <>
      {H(['#CC0001', '#FFF', '#CC0001', '#FFF', '#CC0001', '#FFF', '#CC0001', '#FFF', '#CC0001', '#FFF', '#CC0001', '#FFF', '#CC0001', '#FFF'])}
      <rect width="12" height="9.2" fill="#010066" />
      <circle cx="4.6" cy="4.6" r="2.8" fill="#FC0" />
      <circle cx="5.4" cy="4.6" r="2.4" fill="#010066" />
      {STAR(8.6, 4.6, 1.6, '#FC0')}
    </>
  ),
  SG: () => (
    <>
      {H(['#EF3340', '#FFF'])}
      <circle cx="4.4" cy="4" r="2.6" fill="#FFF" />
      <circle cx="5.4" cy="4" r="2.4" fill="#EF3340" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}>{STAR(7 + 1.4 * Math.cos((i * 2 * Math.PI) / 5 - Math.PI / 2), 4 + 1.4 * Math.sin((i * 2 * Math.PI) / 5 - Math.PI / 2), 0.5, '#FFF')}</g>)}
    </>
  ),
  TH: () => H(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]),
  VN: () => (
    <>
      <rect width="24" height="16" fill="#DA251D" />
      {STAR(12, 8, 4.4, '#FFFF00')}
    </>
  ),
  PH: () => (
    <>
      {H(['#0038A8', '#CE1126'])}
      <path d="M0 0l13.8 8L0 16z" fill="#FFF" />
      <circle cx="4.6" cy="8" r="1.6" fill="#FCD116" />
      {STAR(1.4, 2.2, 0.6, '#FCD116')}
      {STAR(1.4, 13.8, 0.6, '#FCD116')}
      {STAR(10.6, 8, 0.6, '#FCD116')}
    </>
  ),
  AU: () => (
    <>
      <rect width="24" height="16" fill="#012169" />
      <g transform="scale(.5)">
        <path d="M0 0L24 16M24 0L0 16" stroke="#FFF" strokeWidth="3" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#E4002B" strokeWidth="1.2" />
        <rect x="10" width="4" height="16" fill="#FFF" />
        <rect y="6" width="24" height="4" fill="#FFF" />
        <rect x="10.8" width="2.4" height="16" fill="#E4002B" />
        <rect y="6.8" width="24" height="2.4" fill="#E4002B" />
      </g>
      {STAR(6, 12.2, 1.5, '#FFF')}
      {STAR(18, 3, 0.8, '#FFF')}
      {STAR(15.6, 7, 0.8, '#FFF')}
      {STAR(20.4, 6.4, 0.8, '#FFF')}
      {STAR(18, 13, 0.8, '#FFF')}
    </>
  ),
  NZ: () => (
    <>
      <rect width="24" height="16" fill="#012169" />
      <g transform="scale(.5)">
        <path d="M0 0L24 16M24 0L0 16" stroke="#FFF" strokeWidth="3" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.2" />
        <rect x="10" width="4" height="16" fill="#FFF" />
        <rect y="6" width="24" height="4" fill="#FFF" />
        <rect x="10.8" width="2.4" height="16" fill="#C8102E" />
        <rect y="6.8" width="24" height="2.4" fill="#C8102E" />
      </g>
      {STAR(18, 3.2, 1, '#C8102E')}
      {STAR(15.8, 7.4, 1, '#C8102E')}
      {STAR(20.4, 6.8, 0.9, '#C8102E')}
      {STAR(18, 12.8, 1.1, '#C8102E')}
    </>
  ),
  MX: () => (
    <>
      {V(['#006847', '#FFF', '#CE1126'])}
      <circle cx="12" cy="8" r="1.8" fill="#8C5A2B" />
      <path d="M10.4 9.6c1 .8 2.2.8 3.2 0" stroke="#006847" strokeWidth=".6" fill="none" />
    </>
  ),
  BR: () => (
    <>
      <rect width="24" height="16" fill="#009C3B" />
      <path d="M12 1.8L21.6 8 12 14.2 2.4 8z" fill="#FFDF00" />
      <circle cx="12" cy="8" r="3.4" fill="#002776" />
      <path d="M8.8 7.4c2.2-.4 4.4 0 6.4 1.2" stroke="#FFF" strokeWidth=".5" fill="none" />
    </>
  ),
  AR: () => (
    <>
      {H(['#74ACDF', '#FFF', '#74ACDF'])}
      <circle cx="12" cy="8" r="1.5" fill="#F6B40E" />
    </>
  ),
  CL: () => (
    <>
      {H(['#FFF', '#D52B1E'])}
      <rect width="8" height="8" fill="#0039A6" />
      {STAR(4, 4, 1.8, '#FFF')}
    </>
  ),
  CO: () => H(['#FCD116', '#003893', '#CE1126'], [2, 1, 1]),
  ZA: () => (
    <>
      {H(['#E03C31', '#001489'])}
      <path d="M0 0l10.5 8L0 16z" fill="#FFF" />
      <path d="M0 0h3l9 6.4H24v3.2H12L3 16H0l10.5-8z" fill="#FFF" />
      <path d="M0 1.8L8.4 8 0 14.2zM0 0h1.2l9.6 6.9H24v2.2H10.8L1.2 16H0" fill="#007749" />
      <path d="M0 2.8L7 8 0 13.2z" fill="#FFB81C" />
      <path d="M0 4.2L5.2 8 0 11.8z" fill="#000" />
    </>
  ),
  NG: () => V(['#008751', '#FFF', '#008751']),
  KE: () => (
    <>
      {H(['#000', '#FFF', '#BB0000', '#FFF', '#006600'], [3, 0.6, 3, 0.6, 3])}
      <ellipse cx="12" cy="8" rx="2" ry="4" fill="#BB0000" stroke="#000" strokeWidth=".4" />
      <rect x="11.6" y="4.4" width=".8" height="7.2" fill="#FFF" opacity=".7" />
    </>
  ),
};

const FLAG_BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL || ''}/storage/v1/object/public/flags/`;

// Official flag artwork (lipis/flag-icons, MIT) mirrored to our storage; the inline drawings above are only a fallback
export default function Flag({ code, width = 22 }) {
  const h = Math.round((width * 3) / 4);
  const cc = String(code || '').toLowerCase();
  if (/^[a-z]{2}$/.test(cc) && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      <img src={`${FLAG_BASE}${cc}.svg`} width={width} height={h} alt="" aria-hidden="true" loading="lazy" decoding="async"
        style={{ width, height: h, objectFit: 'cover', borderRadius: 2, flex: 'none', boxShadow: '0 0 0 .5px rgba(0, 96, 135,.18)', background: '#EFF3F8' }} />
    );
  }
  return <DrawnFlag code={code} width={width} />;
}

function DrawnFlag({ code, width = 22 }) {
  const draw = FLAGS[code];
  const h = Math.round((width * 2) / 3);
  if (!draw) {
    // No drawn flag yet: neutral badge with the country code
    return (
      <svg width={width} height={h} viewBox="0 0 24 16" aria-hidden="true" style={{ borderRadius: 2, flex: 'none', boxShadow: '0 0 0 .5px rgba(45, 106, 96,.18)' }}>
        <rect width="24" height="16" fill="#EFF3F8" />
        <text x="12" y="11.2" textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif" fill="#006087">{String(code || '').slice(0, 2)}</text>
      </svg>
    );
  }
  return (
    <svg width={width} height={h} viewBox="0 0 24 16" aria-hidden="true" style={{ borderRadius: 2, flex: 'none', boxShadow: '0 0 0 .5px rgba(45, 106, 96,.18)' }}>
      {draw()}
    </svg>
  );
}
