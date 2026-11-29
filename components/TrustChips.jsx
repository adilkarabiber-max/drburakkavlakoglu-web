// Review chips (Google, Trustpilot) for the hero, and licence logos (Ministry of Health, TÜRSAB) for quality/footer
import Icon from '@/components/Icon';
import { CERT_LOGOS, FOOTER_LOGOS, reviewBadges } from '@/lib/settings';

const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z';

export function ReviewChips({ settings, t, className = 'reviews' }) {
  const items = reviewBadges(settings);
  if (!items.length) return null;
  return (
    <div className={className}>
      {items.map((r) => {
        const body = (
          <>
            <img src={r.logo} alt={r.name} className={`review-logo review-logo--${r.key}`} />
            <span className="review-main">
              {r.rating ? (
                <span className="review-score">
                  <strong>{r.rating}</strong>
                  <span className="review-stars" aria-label={`${r.rating} / 5`}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} fill="currentColor" /></svg>
                    ))}
                  </span>
                </span>
              ) : (
                <span className="review-score"><strong className="review-name">{r.name}</strong></span>
              )}
              <span className="review-sub">{r.name} · {r.count ? `${r.count} ${t.word}` : t.read}</span>
            </span>
          </>
        );
        return r.url ? (
          <a key={r.key} href={r.url} target="_blank" rel="noopener noreferrer" className={`review review--${r.key}`}>{body}</a>
        ) : (
          <span key={r.key} className={`review review--${r.key}`}>{body}</span>
        );
      })}
    </div>
  );
}

export function LicenceLogos({ certs, className = 'licences', footer = false }) {
  const logos = footer ? FOOTER_LOGOS : CERT_LOGOS;
  return (
    <div className={className}>
      {certs.map((c, i) =>
        logos[i] ? (
          <img key={c} src={logos[i]} alt={c} title={c} className={`licence-logo licence-logo--${i}`} />
        ) : null,
      )}
    </div>
  );
}

export default ReviewChips;
