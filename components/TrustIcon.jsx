// Two-tone icons for the hero trust row: navy line, gold accent, soft gold fill.
const A = { fill: 'var(--gold)', fillOpacity: 0.16 };
const G = { stroke: 'var(--gold)' };

const ICONS = {
  hospital: (
    <>
      <path d="M11 10V6.6A1.6 1.6 0 0112.6 5h6.8A1.6 1.6 0 0121 6.6V10" />
      <rect x="7" y="10" width="18" height="17" rx="2" {...A} />
      <path d="M16 13v5.4M13.3 15.7h5.4" {...G} strokeWidth="2" />
      <path d="M14 27v-3.6a2 2 0 014 0V27" />
      <path d="M9.8 21.2h1.8M20.4 21.2h1.8" />
      <path d="M4.5 27h23" />
    </>
  ),
  user: (
    <>
      <circle cx="16" cy="12.4" r="4.8" {...A} />
      <path d="M7 27c.9-4.5 4.5-7.2 9-7.2s8.1 2.7 9 7.2" {...A} />
      <path d="M9.6 13a6.4 6.4 0 0112.8 0" />
      <rect x="7.9" y="11.6" width="2.7" height="4.6" rx="1.35" fill="var(--gold)" stroke="var(--gold)" />
      <rect x="21.4" y="11.6" width="2.7" height="4.6" rx="1.35" fill="var(--gold)" stroke="var(--gold)" />
      <path d="M22.8 16.4v.6a2.8 2.8 0 01-2.8 2.8h-1.6" {...G} />
    </>
  ),
  hotel: (
    <>
      <path d="M12.5 10V7.6A1.6 1.6 0 0114.1 6h3.8a1.6 1.6 0 011.6 1.6V10" />
      <rect x="8" y="10" width="16" height="15" rx="2.6" {...A} />
      <path d="M12.8 10v15M19.2 10v15" {...G} />
      <circle cx="11.6" cy="27.2" r="1.3" fill="var(--navy)" />
      <circle cx="20.4" cy="27.2" r="1.3" fill="var(--navy)" />
    </>
  ),
};

export default function TrustIcon({ name }) {
  return (
    <span className="ti" aria-hidden="true">
      <svg width="32" height="32" viewBox="2 2 28 28" fill="none" stroke="var(--navy)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name] || ICONS.user}
      </svg>
    </span>
  );
}
