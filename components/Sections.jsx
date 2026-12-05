// Homepage sections (server components). Order follows the Rememore IA.
import Link from 'next/link';
import YouTubeLite from '@/components/YouTubeLite';
import VideoRow from '@/components/VideoRow';
import ReviewText from '@/components/ReviewText';
import { reviewTx, txLabel } from '@/lib/review-tx';

const RT = withExtra({ tr: { more: 'Devamını gör', less: 'Daha az göster' }, en: { more: 'Read more', less: 'Show less' }, de: { more: 'Weiterlesen', less: 'Weniger anzeigen' } });
import { GOOGLE_REVIEW_ITEMS, TRUSTPILOT_REVIEW_ITEMS } from '@/lib/reviews-data';

// Trustpilot and Google reviews alternating
const mixReviews = (a, b) => { const out = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); } return out; };
import { MEDIA_VIDEOS, PATIENT_VIDEOS, VIDEO_TEXT, CHANNEL_URL } from '@/lib/videos';
import { treatmentHref } from '@/lib/treatments';
import Icon from '@/components/Icon';
import Marquee from '@/components/Marquee';
import HeroForm from '@/components/HeroForm';
import { ReviewChips } from '@/components/TrustChips';
import { CATEGORY_KEYS } from '@/lib/i18n';
import { pageHref, DEFAULT_ADDRESS } from '@/lib/home-content';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import BaGallery from '@/components/BaGallery';
import HeroSlides from '@/components/HeroSlides';
import { MEDIA_T, MEDIA_GROUPS, MEDIA_HOME } from '@/lib/media';
import PatientVideos from '@/components/PatientVideos';
import JourneyFx from '@/components/JourneyFx';
import { BLOG_TEXT } from '@/lib/blog';
import { tx, withExtra } from '@/lib/tx';

const JOURNEY_ICONS = ['clipboard', 'stetho', 'file', 'hospital', 'calendar'];
const WHY_ICONS = ['pulse', 'hospital', 'badge'];
const SERVICE_ICONS = ['camera', 'doctor', 'whatsapp'];

export function formProps(locale, d, h, residence, extra = {}) {
  const treatmentNames = {};
  CATEGORY_KEYS.forEach((k) => {
    treatmentNames[k] = d.treatments[k].n;
  });
  return {
    locale,
    t: h.form,
    errors: d.form,
    done: { h: d.form.doneH, s: d.form.doneS },
    countries: d.countries,
    treatmentNames,
    inquiryHref: `/${locale}/${d.inquiryPath}`,
    residence,
    ...extra,
  };
}

function SecHead({ eyebrow, title, text, center = false, dark = false, children }) {
  return (
    <div className={`sh${center ? ' sh--center' : ''}${dark ? ' sh--dark' : ''}`}>
      <div className="sh-text">
        <h2 className="h2">{title}</h2>
        {text ? <p className="lead">{text}</p> : null}
      </div>
      {children}
    </div>
  );
}

/* 1 — Hero: full-bleed media, tag, headline, rating/licence pills, enquiry form card */
/* Soft light curves behind the hero (neutral, decorative) */
export function HeroLines() {
  return (
    <svg className="hero-lines" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hw1" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".95" />
          <stop offset=".6" stopColor="#EEF3FA" stopOpacity=".75" />
          <stop offset="1" stopColor="#E3EAF5" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="hw2" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".2" />
          <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="hgold" x1="0" x2="1">
          <stop offset="0" stopColor="#69D1C7" stopOpacity="0" />
          <stop offset=".5" stopColor="#69D1C7" stopOpacity=".45" />
          <stop offset="1" stopColor="#69D1C7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hblue" x1="0" x2="1">
          <stop offset="0" stopColor="#7E9CCE" stopOpacity="0" />
          <stop offset=".5" stopColor="#7E9CCE" stopOpacity=".35" />
          <stop offset="1" stopColor="#7E9CCE" stopOpacity="0" />
        </linearGradient>
        <filter id="hsoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="60" /></filter>
      </defs>
      <ellipse cx="1150" cy="170" rx="420" ry="260" fill="#7E9CCE" opacity=".16" filter="url(#hsoft)" />
      <ellipse cx="180" cy="520" rx="380" ry="240" fill="#9FABBE" opacity=".14" filter="url(#hsoft)" />
      <ellipse cx="560" cy="120" rx="260" ry="140" fill="#69D1C7" opacity=".06" filter="url(#hsoft)" />
      <path d="M-40 600 C 300 470, 640 760, 1000 640 S 1400 380, 1500 430 L1500 960 L-40 960 Z" fill="url(#hw1)" />
      <path d="M-40 760 C 380 650, 760 860, 1120 760 S 1430 610, 1500 640 L1500 960 L-40 960 Z" fill="url(#hw2)" />
    </svg>
  );
}

// Built-in banner: fixed collage of congress / operating-room photos in the same banner box
const HERO_COLLAGE = [
  { f: 'ameliyathane-ekip', focus: '58% 45%' },
  { f: 'ibc-oxford-roportaj', focus: '50% 30%' },
  { f: 'ibc-turkiye-summit-2025', focus: '50% 45%' },
  { f: 'dimer-diabetes-2024-panel', focus: '50% 60%' },
];

export function Hero({ d, h, fp, settings }) {
  const media = settings.hero || {};
  const video = typeof media.video_url === 'string' && media.video_url.startsWith('https://') ? media.video_url : '';
  const image = typeof media.image_url === 'string' && media.image_url.startsWith('https://') ? media.image_url : '/img/hero-banner.webp';
  const custom = (Array.isArray(media.slides) ? media.slides : []).filter((x) => typeof x?.url === 'string' && x.url.startsWith('https://')).slice(0, 8);
  // No slides chosen in the panel → built-in photo set (operating room, congresses) in the same banner box
  const slides = custom;
  const collage = !custom.length && !video && image === '/img/hero-banner.webp';
  return (
    <section className={video || slides.length || image ? `hero hero--photo${image === '/img/hero-banner.webp' ? ' hero--banner' : ''}` : 'hero'}>
      <div className="hero-media" aria-hidden="true">
        {video ? (
          <video autoPlay muted loop playsInline poster={media.poster_url || slides[0]?.url || image || undefined}>
            <source src={video} />
          </video>
        ) : slides.length ? (
          <HeroSlides slides={slides} />
        ) : collage ? (
          <div className="hero-collage">
            {HERO_COLLAGE.map((x, k) => (
              <img key={x.f} src={`/img/media/${x.f}-sm.webp`} alt="" style={{ objectPosition: x.focus }} loading={k < 2 ? 'eager' : 'lazy'} fetchPriority={k === 0 ? 'high' : 'auto'} decoding="async" />
            ))}
          </div>
        ) : image ? (
          <img src={image} alt="" />
        ) : (
          <HeroLines />
        )}
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="wrap hero-in">
        <div className="hero-copy">
          {!(video || slides.length || image) ? (
            <figure className="hero-portrait hero-portrait--banner"><img src="/img/hero-banner.webp" alt="Prof. Dr. Burak Kavlakoğlu ve ameliyat ekibi" width="410" height="250" fetchPriority="high" /></figure>
          ) : null}
          <div className="hero-text">
            <h1 className="hero-h1">
              {h.h1.pre} <strong>{h.h1.em}</strong>{h.h1.post ? ` ${h.h1.post}` : ''}
            </h1>
            {h.heroSub ? <p className="hero-sub">{h.heroSub}</p> : null}
          </div>
          <ReviewChips settings={settings} t={h.reviews} className="reviews reviews--hero" />
        </div>
        <div className="hero-form" id="form">
          <HeroForm {...fp} idp="hf" variant="hero" listenBmi noResidence />
        </div>
      </div>
    </section>
  );
}

/* 2 — Treatment areas */
export function Treatments({ locale, d, h }) {
  const inquiryHref = `/${locale}/${d.inquiryPath}`;
  return (
    <section className="sec" id="treatments">
      <div className="wrap stack-xl">
        <SecHead eyebrow={h.eyebrow.treatments} title={h.treat.h} text={h.treat.s}>
          <Link href={inquiryHref} className="btn btn--ghost">
            {h.treat.all} <Icon name="arrow" size={16} />
          </Link>
        </SecHead>
        <div className="tgrid">
          {CATEGORY_KEYS.map((k) => (
            <Link key={k} href={treatmentHref(locale, k)} className="tcard">
              <span className="tcard-top">
                <span className="tcard-icon"><Icon name={k} size={26} strokeWidth={1.6} /></span>
                <span className="tcard-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
              </span>
              <span className="tcard-body">
                <span className="tcard-name">{d.treatments[k].n}</span>
                <span className="tcard-tags">
                  {(d.form.subs[k] || []).filter((x) => !/bilmiyorum|weiß|know|görüş|meinung|opinion/i.test(x)).slice(0, 4).map((x) => (
                    <span key={x} className="tcard-tag">{x}</span>
                  ))}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 3 — About: mission + link list + key facts (video replaces facts once provided) */
export function About({ locale, h, settings }) {
  const hrefs = [pageHref(locale, 'about'), `/${locale}#journey`, `/${locale}#quality`];
  const v = settings?.hero?.about_video_url;
  const video = typeof v === 'string' && v.startsWith('https://') ? v : '';
  return (
    <section className="sec sec--soft" id="about">
      <div className="wrap about">
        <div className="about-copy">
          <h2 className="h2">{h.about.h}</h2>
          <p className="lead">{h.about.p}</p>
          <ul className="llist">
            {h.about.links.map(([title, text], i) => (
              <li key={title}>
                <Link href={hrefs[i]} className="llink">
                  <span className="llink-text">
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </span>
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {video ? (
          <video className="about-video" controls preload="metadata" playsInline>
            <source src={video} />
          </video>
        ) : (
          <div className="facts">
            {h.facts.map(([title, text]) => (
              <div key={title} className="fact">
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* 4 — Why (unused) */
export function Why({ h }) {
  return (
    <section className="sec" id="why">
      <div className="wrap stack-xl">
        <SecHead eyebrow={h.eyebrow.why} title={h.why.h} text={h.why.p} />
        <div className="why-grid">
          {h.why.items.map(([title, text], i) => (
            <div key={title} className="why">
              <span className="why-icon"><Icon name={WHY_ICONS[i]} size={24} /></span>
              <h3 className="h3">{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 5 — Your journey (5 steps) */
export function Journey({ locale, d, h }) {
  return (
    <section className="sec" id="journey">
      <div className="wrap jrny jrny--h">
        <div className="jrny-intro">
          <h2 className="h2">{h.journeyH}</h2>
          <p className="lead">{h.journeyS}</p>
          <Link href={`/${locale}/${d.inquiryPath}`} className="btn btn--dark">
            {h.journeyBtn} <Icon name="arrow" size={16} />
          </Link>
        </div>
        <ol className="jsteps">
          {h.journey.map(([title, text, tag], i) => (
            <li key={title} className="jstep">
              <span className="jstep-marker">
                <span className="jstep-no">{i + 1}</span>
              </span>
              <div className="jstep-card">
                <span className="jstep-icon"><Icon name={JOURNEY_ICONS[i]} size={20} /></span>
                <div className="jstep-body">
                  <div className="jstep-head">
                    <strong>{title}</strong>
                  </div>
                  <p>{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <JourneyFx />
      </div>
    </section>
  );
}

/* Videos from the doctor's YouTube channel (TV, conferences, information) */
export function VideoSection({ locale }) {
  const vt = VIDEO_TEXT[locale] || VIDEO_TEXT.en;
  if (!MEDIA_VIDEOS.length) return null;
  return (
    <section className="sec" id="videos">
      <div className="wrap stack-xl">
        <SecHead eyebrow={vt.eyebrow} title={vt.h} text={vt.s} />
        <div className="yt-frame">
          <a className="yt-frame-head" href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">
            <svg width="34" height="24" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000" /><path d="M11 5.5v9l7.8-4.5z" fill="#fff" /></svg>
            <strong>YouTube</strong><span>@bkavlakoglu</span>
          </a>
          <VideoRow label={vt.h} prev={vt.prev} next={vt.next}>
            {MEDIA_VIDEOS.map((v) => (
              <li key={v.id} className={v.short ? 'is-short' : 'is-wide'}>
                <YouTubeLite id={v.id} short={v.short} title={v.t[locale] || v.t.en} caption={v.t[locale] || v.t.en} playLabel={vt.play} />
              </li>
            ))}
          </VideoRow>
        </div>
      </div>
    </section>
  );
}

/* Scrolling customer reviews (real reviews, stored in site_settings.testimonials) */
const regionName = (cc, l) => {
  if (!/^[A-Z]{2}$/.test(cc)) return cc;
  try { return new Intl.DisplayNames([l], { type: 'region' }).of(cc) || cc; } catch { return cc; }
};
const T_STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z';
export function Testimonials({ locale, h, settings }) {
  const manual = (settings?.testimonials?.items?.length ? settings.testimonials.items : mixReviews(TRUSTPILOT_REVIEW_ITEMS, GOOGLE_REVIEW_ITEMS)).filter((x) => x && x.text && x.name && (!Array.isArray(x.locales) || x.locales.includes(locale) || ((locale === 'sq' || locale === 'fr') && x.locales.includes('en')) || reviewTx(x, locale)));
  const items = [...(settings?.google_reviews?.items || []), ...manual].slice(0, 36);
  const videos = (settings?.patient_videos?.items || []).filter((v) => v?.url && (v.locales || []).includes(locale));
  const vt = VIDEO_TEXT[locale] || VIDEO_TEXT.en;
  if (!items.length && !videos.length && !PATIENT_VIDEOS.length) return null;
  const tp = settings?.reviews?.trustpilot_url;
  const g = settings?.google_reviews?.url || settings?.reviews?.google_url;
  const fmt = (v) => {
    try {
      return new Intl.DateTimeFormat({ tr: 'tr-TR', de: 'de-DE', sq: 'sq-AL', fr: 'fr-FR', ru: 'ru-RU', ar: 'ar' }[locale] || 'en-GB', { month: 'long', year: 'numeric' }).format(new Date(`${v}-01`));
    } catch {
      return v;
    }
  };
  const card = (r, i, hidden) => {
    const src = r.source === 'google' ? 'Google' : 'Trustpilot';
    const href = r.source === 'google' ? g : tp;
    const logo = r.source === 'google' ? '/logos/google.png' : '/logos/trustpilot-star.png';
    return (
      <li key={`${i}-${hidden ? 'b' : 'a'}`} className={`tcm tcm--${r.source === 'google' ? 'google' : 'trustpilot'}`} aria-hidden={hidden || undefined}>
        <span className="tcm-top">
          <span className="tcm-stars" aria-label={`${r.rating || 5} / 5`}>
            {[0, 1, 2, 3, 4].map((k) => (
              <svg key={k} width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" className={k < (r.rating || 5) ? 'on' : ''}><path d={T_STAR} fill="currentColor" /></svg>
            ))}
          </span>
          {href && !hidden ? (
            <a className="tcm-src" href={href} target="_blank" rel="noopener noreferrer" aria-label={src}>
              <img src={logo} alt="" width="18" height="18" />{src}
            </a>
          ) : (
            <span className="tcm-src"><img src={logo} alt="" width="18" height="18" />{src}</span>
          )}
        </span>
        <ReviewText text={r.text} translated={reviewTx(r, locale)} txl={txLabel(locale)} more={RT[locale]?.more || RT.en.more} less={RT[locale]?.less || RT.en.less} />
        <span className="tcm-who">
          <span className="tcm-avatar" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
          <span className="tcm-meta">
            <strong>{r.author_url ? <a href={r.author_url} target="_blank" rel="noopener noreferrer">{r.name}</a> : r.name}{r.country ? <span className="tcm-cc"> · {regionName(r.country, locale)}</span> : null}</strong>
            {r.date ? <span>{fmt(r.date)}</span> : null}
          </span>
        </span>
      </li>
    );
  };
  return (
    <section className="sec sec--soft" id="reviews">
      <div className="wrap stack-xl">
        <SecHead eyebrow={h.testi.eyebrow} title={h.testi.h} text={h.testi.s}>
          <ReviewChips settings={settings} t={h.reviews} className="reviews reviews--light" />
        </SecHead>
        {videos.length ? <PatientVideos items={videos} label={h.testi.video} title={h.testi.videos} /> : null}
        {PATIENT_VIDEOS.length ? (
          <div>
            <h3 className="yt-h3">{vt.patients}</h3>
            <ul className="yt-row">
              {PATIENT_VIDEOS.map((v, i) => (
                <li key={v.id} className={v.short ? '' : 'wide'}>
                  <YouTubeLite id={v.id} short={v.short} title={`${vt.patients} ${i + 1}`} playLabel={vt.play} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {items.length ? (
        <Marquee>
          {items.map((r, i) => card(r, i, false))}
          {items.map((r, i) => card(r, i, true))}
        </Marquee>
      ) : null}
      <div className="wrap">
        {items.length ? <p className="tcm-note">{h.testi.note}</p> : null}
      </div>
    </section>
  );
}

/* 4+5 — Why + journey on one image (unused) */
export function WhyJourney({ locale, d, h, settings }) {
  const img = settings?.why?.image_url;
  const image = typeof img === 'string' && img.startsWith('https://') ? img : '';
  return (
    <section className="wj" id="journey">
      <div className="wj-media" aria-hidden="true">
        {image ? <img src={image} alt="" loading="lazy" /> : null}
      </div>
      <div className="wj-shade" aria-hidden="true" />
      <div className="wrap wj-in">
        <div className="wj-head" id="why">
          <span className="wj-tag">{h.whyJ.tag}</span>
          <h2 className="wj-h">
            {h.whyJ.a} <span className="wj-hl">{h.whyJ.b}</span>
          </h2>
          <p className="wj-lead">{h.why.p}</p>
        </div>
        <div className="wj-stats">
          {h.whyJ.stats.map(([value, label]) => (
            <div key={value} className="wj-stat">
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="wj-head wj-head--journey">
          <h2 className="wj-h">
            {h.whyJ.ja} <span className="wj-hl">{h.whyJ.jb}</span>
          </h2>
          <p className="wj-lead">{h.journeyS}</p>
        </div>
        <ol className="wj-steps">
          {h.journey.map(([title, text, tag], i) => (
            <li key={title} className="wj-step">
              <div className="wj-step-top">
                <span className="wj-step-icon"><Icon name={JOURNEY_ICONS[i]} size={20} /></span>
                <span className="wj-step-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <span className="wj-step-title">{title}</span>
              <span className="wj-step-text">{text}</span>
            </li>
          ))}
        </ol>
        <div className="wj-cta">
          <Link href={`/${locale}/${d.inquiryPath}`} className="btn wj-btn">
            {h.journeyBtn}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 6 — In numbers (only with real figures from the admin panel) */
export function Stats({ locale, h, settings }) {
  const stats = settings.stats.items
    .map((s) => ({ value: s.value, label: (s.label && (s.label[locale] || s.label.tr || s.label.en)) || '' }))
    .filter((s) => s.value && s.label)
    .slice(0, 4);
  if (!stats.length) return null;
  return (
    <section className="sec sec--tight">
      <div className="wrap stack-xl">
        <h2 className="h2 center-text">{h.statsH}</h2>
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 7 — Free consultation CTA */
export function FreeConsult({ locale, d, h, phone, wa }) {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="consult">
          <div className="consult-copy">
            <h2 className="h2">{h.free.h}</h2>
            <p className="lead">{h.free.p}</p>
          </div>
          <div className="consult-side">
            <ul className="ticks">
              {h.freeList.map((x) => (
                <li key={x}>
                  <span className="tick"><Icon name="check" size={14} strokeWidth={2.6} /></span> {x}
                </li>
              ))}
            </ul>
            <div className="row">
              <Link href={`/${locale}/${d.inquiryPath}`} className="btn btn--dark btn--lg">
                {h.free.online} <Icon name="arrow" size={16} />
              </Link>
              {phone ? (
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn--ghost btn--lg">
                  <Icon name="phone" size={18} /> {h.free.call}
                </a>
              ) : null}
              {wa ? (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--lg">
                  <Icon name="whatsapp" size={18} /> WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 8 — Quality / certificates */
// Association logos, same order as quality.certs in every language
const QLOGOS = ['/img/logos/tcd.webp', '/img/logos/toss.webp', '/img/logos/bmcd.webp', '/img/logos/thpbcd.webp', '/img/logos/essr.webp', '/img/logos/ito.webp'];
export function Quality({ h, card = false }) {
  const grid = (
        <div className="qgrid">
          {h.quality.certs.map(([title, by], i) => (
            <div key={title} className="qcard">
              {QLOGOS[i] ? (
                <span className="qcard-logo qcard-logo--img"><img src={QLOGOS[i]} alt={title} loading="lazy" /></span>
              ) : (
                <span className="qcard-logo qcard-logo--icon">
                  <Icon name="badge" size={36} strokeWidth={1.4} />
                </span>
              )}
              <span className="qcard-text">
                <strong>{title}</strong>
              </span>
            </div>
          ))}
        </div>
  );
  if (card) {
    return (
      <div className="bio-card" id="quality">
        <h2 className="h2">{h.quality.h}</h2>
        {grid}
      </div>
    );
  }
  return (
    <section className="sec" id="quality">
      <div className="wrap stack-xl">
        <SecHead eyebrow={h.eyebrow.quality} title={h.quality.h} text={h.quality.p} />
        {grid}
      </div>
    </section>
  );
}

/* 9 — Promo banner */
export function Banner({ locale, d, h }) {
  return (
    <section className="sec sec--tight">
      <div className="wrap">
        <div className="banner">
          <div className="banner-text">
            <h2 className="h2">{h.banner.h}</h2>
            <p>{h.banner.p}</p>
          </div>
          <Link href={`/${locale}/${d.inquiryPath}`} className="btn btn--light btn--lg">
            {h.banner.btn} <Icon name="arrow" size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 10 — Service cards: send photos / ask a doctor / WhatsApp */
export function Services({ locale, d, h, wa }) {
  const inquiryHref = `/${locale}/${d.inquiryPath}`;
  const hrefs = [inquiryHref, inquiryHref, wa ? `https://wa.me/${wa}` : pageHref(locale, 'contact')];
  return (
    <section className="sec sec--flushTop">
      <div className="wrap sgrid">
        {h.services.map(([title, text, cta], i) => {
          const external = hrefs[i].startsWith('https://');
          const Tag = external ? 'a' : Link;
          return (
            <Tag
              key={title}
              href={hrefs[i]}
              className="scard"
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <span className="scard-icon"><Icon name={SERVICE_ICONS[i]} size={22} /></span>
              <h3 className="scard-title">{title}</h3>
              <p className="scard-text">{text}</p>
              <span className="scard-cta">
                {cta} <Icon name="arrow" size={16} />
              </span>
            </Tag>
          );
        })}
      </div>
    </section>
  );
}

/* — Before / after: only TR + EN, only real cases uploaded in the admin (not on DE: HWG §11). Legal review pending. */
const BA_TEXT = {
  tr: { h: 'Önce ve sonra', s: 'Hastalarımızın izniyle paylaştığımız gerçek sonuçlar. Karşılaştırmak için çizgiyi kaydırın.', before: 'Önce', after: 'Sonra', slider: 'Önce ve sonra fotoğrafını karşılaştır', note: 'Fotoğraflar hastalarımızın yazılı onayıyla paylaşılmıştır. Sonuçlar kişiden kişiye farklılık gösterir ve bir garanti niteliği taşımaz.', cta: 'Ücretsiz değerlendirme isteyin' },
  en: { h: 'Before and after', s: 'Real results, shared with our patients’ permission. Drag the line to compare.', before: 'Before', after: 'After', slider: 'Compare before and after photo', note: 'Photos are shared with our patients’ written consent. Results vary from person to person and are not a guarantee.', cta: 'Request a free assessment' },
};
// Before/after collages supplied by the practice (watermarked, published with patient consent). Not shown on DE (HWG §11).
const BA_PHOTOS = Array.from({ length: 12 }, (_, i) => `/img/ba/ba-${String(i + 1).padStart(2, '0')}.webp`);
const BA_G = {
  tr: { h: 'Önce ve sonra', s: 'Hastalarımızın izniyle paylaştığımız gerçek sonuçlar. Büyütmek için fotoğrafa dokunun.', alt: 'Tüp mide öncesi ve sonrası', prev: 'Önceki', next: 'Sonraki', close: 'Kapat', note: 'Fotoğraflar hastaların izniyle paylaşılmıştır. Sonuçlar kişiden kişiye değişir ve bir garanti değildir.', cta: 'Değerlendirme isteyin' },
  en: { h: 'Before and after', s: 'Real results, shared with our patients’ permission. Tap a photo to enlarge.', alt: 'Gastric sleeve before and after', prev: 'Previous', next: 'Next', close: 'Close', note: 'Photos are shared with the patients’ permission. Results vary from person to person and are not a guarantee.', cta: 'Request an assessment' },
  sq: { h: 'Para dhe pas', s: 'Rezultate të vërteta, të ndara me lejen e pacientëve tanë. Prekni një foto për ta zmadhuar.', alt: 'Sleeve gastrik para dhe pas', prev: 'E mëparshmja', next: 'Tjetra', close: 'Mbyll', note: 'Fotot ndahen me lejen e pacientëve. Rezultatet ndryshojnë nga personi në person dhe nuk janë garanci.', cta: 'Kërkoni një vlerësim' },
  fr: { h: 'Avant et après', s: 'Des résultats réels, partagés avec l’accord de nos patients. Touchez une photo pour l’agrandir.', alt: 'Sleeve gastrique avant et après', prev: 'Précédente', next: 'Suivante', close: 'Fermer', note: 'Photos partagées avec l’accord des patients. Les résultats varient d’une personne à l’autre et ne constituent pas une garantie.', cta: 'Demander une évaluation' },
  ru: { h: 'До и после', s: 'Реальные результаты, опубликованные с согласия наших пациентов. Нажмите на фото, чтобы увеличить.', alt: 'Рукавная гастрэктомия: до и после', prev: 'Назад', next: 'Далее', close: 'Закрыть', note: 'Фотографии опубликованы с согласия пациентов. Результаты индивидуальны и не являются гарантией.', cta: 'Запросить оценку' },
  ar: { h: 'قبل وبعد', s: 'نتائج حقيقية ننشرها بإذن مرضانا. اضغط على الصورة لتكبيرها.', alt: 'تكميم المعدة قبل وبعد', prev: 'السابق', next: 'التالي', close: 'إغلاق', note: 'تُنشر الصور بإذن المرضى. تختلف النتائج من شخص لآخر ولا تُعد ضمانًا.', cta: 'اطلب تقييمًا' },
};
export function BeforeAfter({ locale, d, cases }) {
  const g = BA_G[locale];
  if (g && !cases?.length) {
    return (
      <section className="sec sec--soft" id="before-after">
        <div className="wrap stack-xl">
          <SecHead title={g.h} text={g.s}>
            <Link className="btn btn--dark" href={`/${locale}/${d.inquiryPath}`} data-ev="before_after">{g.cta} →</Link>
          </SecHead>
          <BaGallery items={BA_PHOTOS} alt={g.alt} prev={g.prev} next={g.next} close={g.close} />
          <p className="tcm-note">{g.note}</p>
        </div>
      </section>
    );
  }
  const t = BA_TEXT[locale];
  if (!t || !cases?.length) return null;
  return (
    <section className="sec sec--soft" id="before-after">
      <div className="wrap stack-xl">
        <SecHead title={t.h} text={t.s}>
          <Link className="btn btn--dark" href={`/${locale}/${d.inquiryPath}`} data-ev="before_after">{t.cta} →</Link>
        </SecHead>
        <ul className="ba-grid">
          {cases.map((c) => {
            const name = d.treatments?.[c.category]?.n || '';
            return (
              <li key={c.id} className="ba-card">
                <BeforeAfterSlider before={c.before_url} after={c.after_url} labels={t} alt={name} />
                <div className="ba-cap">
                  <strong>{name}</strong>
                  {c.caption || c.timeframe ? <span>{[c.caption, c.timeframe].filter(Boolean).join(' · ')}</span> : null}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="tcm-note">{t.note}</p>
      </div>
    </section>
  );
}

/* — Latest blog posts */
export function BlogTeaser({ locale, d, posts }) {
  if (!posts?.length) return null;
  const t = BLOG_TEXT[locale];
  const H = withExtra({ de: 'Artikel', tr: 'Makaleler', en: 'Articles' })[locale];
  const S = withExtra({ de: 'Wissenswertes zu Adipositas, Diabetes und Behandlung.', tr: 'Obezite, diyabet ve tedavi süreci hakkında bilmeniz gerekenler.', en: 'What to know about obesity, diabetes and treatment.' })[locale];
  const fmt = new Intl.DateTimeFormat(t.date, { dateStyle: 'long', timeZone: 'Europe/Istanbul' });
  return (
    <section className="sec" id="blog">
      <div className="wrap stack-xl">
        <SecHead title={H} text={S}>
          <Link className="btn btn--ghost" href={`/${locale}/blog`}>{t.back} →</Link>
        </SecHead>
        <div className="blog-grid blog-grid--row">
          {posts.map((x) => (
            <Link key={x.id} href={`/${locale}/blog/${x.slug}`} className="blog-card">
              <div className="blog-card-img">
                {x.cover_url ? <img src={x.cover_url} alt={x.cover_alt || ''} loading="lazy" /> : <span className="blog-card-ph" aria-hidden="true"><HeroLines /></span>}
              </div>
              <div className="blog-card-body">
                <span className="blog-meta">
                  {x.category && d.treatments?.[x.category] ? `${d.treatments[x.category].n} · ` : ''}
                  <time dateTime={x.published_at}>{fmt.format(new Date(x.published_at))}</time>
                </span>
                <h3 className="blog-card-h">{x.title}</h3>
                {x.excerpt ? <p className="blog-card-p">{x.excerpt}</p> : null}
                <span className="blog-more">{t.read} →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 12 — Contact block with second form */
export function ContactBlock({ h, fp, settings, headingTag = 'h2' }) {
  const phone = settings.contact?.phone || '';
  const email = settings.contact?.email || '';
  const address = settings.contact?.address || DEFAULT_ADDRESS;
  const H = headingTag;
  return (
    <section className="sec sec--soft" id="contact">
      <div className="wrap contact">
        <div className="contact-copy">
          <H className="h2">
            {h.contact.h1} <strong>{h.contact.h2}</strong>
          </H>
          <ul className="cinfo">
            {address ? (
              <li>
                <span className="cinfo-icon"><Icon name="pin" size={18} /></span>
                <span>{address}</span>
              </li>
            ) : null}
            {phone ? (
              <li>
                <span className="cinfo-icon"><Icon name="phone" size={18} /></span>
                <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
              </li>
            ) : null}
            {email ? (
              <li>
                <span className="cinfo-icon"><Icon name="mail" size={18} /></span>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            ) : null}
          </ul>
        </div>
        <HeroForm {...fp} idp="cf" />
      </div>
    </section>
  );
}

/* — About the doctor: intro + quote + link on the left, focus areas and milestones on the right */
export function WhyUs({ locale, h }) {
  const hrefs = [pageHref(locale, 'about'), `/${locale}#journey`, `/${locale}#quality`];
  return (
    <section className="sec sec--soft" id="why">
      <div className="wrap"><div className="whyus whyus--photo">
        <figure className="whyus-photo">
          <img src="/img/doctor-suit.webp" alt="Prof. Dr. Burak Kavlakoğlu" width="331" height="447" loading="lazy" />
        </figure>
        <div className="whyus-copy">
          <h2 className="h2">{h.why.h}</h2>
          <p className="lead">{h.about.p}</p>
          {h.about.quote ? <blockquote className="whyus-quote"><p>{h.about.quote}</p><cite>Prof. Dr. Burak Kavlakoğlu</cite></blockquote> : null}
          <ul className="llist">
            {h.about.links.slice(0, 1).map(([title, text], i) => (
              <li key={title}>
                <Link href={hrefs[i]} className="llink">
                  <span className="llink-text">
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </span>
                  <Icon name="arrow" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div></div>
    </section>
  );
}

/* — Contact: one place for every way to reach us + the form */
export function ContactV({ locale, d, h, fp, settings, wa, headingTag = 'h2' }) {
  const phone = settings.contact?.phone || '';
  const email = settings.contact?.email || '';
  const address = settings.contact?.address || DEFAULT_ADDRESS;
  const inquiryHref = `/${locale}/${d.inquiryPath}`;
  const H = headingTag;
  const ways = [
    { icon: 'camera', title: h.services[0][0], text: h.services[0][1], href: inquiryHref },
    { icon: 'doctor', title: h.services[1][0], text: h.services[1][1], href: inquiryHref },
    wa ? { icon: 'whatsapp', title: h.services[2][0], text: h.services[2][1], href: `https://wa.me/${wa}`, ext: true } : null,
  ].filter(Boolean);
  return (
    <section className="sec sec--soft" id="contact">
      <div className="wrap contact">
        <div className="contact-copy">
          <H className="h2">
            {h.contact.h1} {h.contact.h2}
          </H>
          <p className="lead">{h.free.p}</p>
          <ul className="ways">
            {ways.map((w) => (
              <li key={w.title}>
                <a href={w.href} className="way" {...(w.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <span className="way-icon"><Icon name={w.icon} size={18} /></span>
                  <span className="llink-text">
                    <strong>{w.title}</strong>
                    <span>{w.text}</span>
                  </span>
                  <Icon name="arrow" size={16} />
                </a>
              </li>
            ))}
          </ul>
          <ul className="cinfo">
            {address ? <li><Icon name="pin" size={16} /> <span>{address}</span></li> : null}
            {phone ? <li><Icon name="phone" size={16} /> <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></li> : null}
            {email ? <li><Icon name="mail" size={16} /> <a href={`mailto:${email}`}>{email}</a></li> : null}
          </ul>
          <div className="social social--light">
            {[
              ['facebook', 'Facebook', settings.social?.facebook],
              ['instagram', 'Instagram', settings.social?.instagram],
              ['youtube', 'YouTube', settings.social?.youtube],
              ['tiktok', 'TikTok', settings.social?.tiktok],
              ['whatsapp', 'WhatsApp', wa ? `https://wa.me/${wa}` : ''],
            ].map(([k, label, href]) => {
              const ok = typeof href === 'string' && href.startsWith('https://');
              return (
                <a key={k} href={ok ? href : '#'} className={`social-btn social-btn--${k}`} aria-label={label} {...(ok ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <Icon name={k} size={20} />
                </a>
              );
            })}
          </div>
        </div>
        <HeroForm {...fp} idp="cf" />
      </div>
    </section>
  );
}

/* Media teaser: four photos from congresses / OR, links to the media page */
export function MediaTeaser({ locale }) {
  const t = MEDIA_T[locale] || MEDIA_T.en;
  const all = MEDIA_GROUPS.flatMap((g) => g.items);
  const items = MEDIA_HOME.map((f) => all.find((x) => x.f === f)).filter(Boolean);
  const href = pageHref(locale, 'media');
  return (
    <section className="sec" id="media">
      <div className="wrap stack-xl">
        <SecHead eyebrow={t.eyebrow} title={t.h} text={t.home}>
          <Link href={href} className="btn btn--ghost">
            {t.all} <Icon name="arrow" size={16} />
          </Link>
        </SecHead>
        <ul className="media-teaser">
          {items.map((x) => (
            <li key={x.f}>
              <Link href={href}>
                <img src={`/img/media/${x.f}-sm.webp`} alt={x[locale] || x.en} loading="lazy" decoding="async" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
