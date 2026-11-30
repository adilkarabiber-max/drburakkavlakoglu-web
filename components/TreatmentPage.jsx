// Treatment category / procedure page (server component). Sections render only when content exists.
import Link from 'next/link';
import Icon from '@/components/Icon';
import HeroForm from '@/components/HeroForm';
import { ReviewChips } from '@/components/TrustChips';
import { Testimonials, HeroLines } from '@/components/Sections';
import HeroSlides from '@/components/HeroSlides';
import { CATEGORY_KEYS } from '@/lib/i18n';
import { TREATMENTS, TL, FACT_ICONS, FACT_KEYS, treatmentHref } from '@/lib/treatments';
import { PROCEDURES, PL, procHref } from '@/lib/procedures';
import BmiCalculator from '@/components/BmiCalculator';
import { BMI } from '@/lib/bmi';
import Markdown from '@/components/Markdown';

const LONG_H = { tr: 'Ayrıntılı bilgi' };

export default function TreatmentPage({ k, locale, d, h, fp, settings, proc }) {
  const cat = TREATMENTS[k][locale];
  const c0 = proc ? proc[locale] : cat;
  // Turkish pages show only the doctor's own texts: rewritten summary sections (suitability, course, FAQ) are hidden,
  // and the risk section is not shown in any language.
  const c = locale === 'tr' ? { ...c0, signs: null, suitYes: null, suitNo: null, recovery: null, faq: null, risks: null } : { ...c0, risks: null };
  const t = TL[locale];
  const pl = PL[locale];
  const procs = PROCEDURES[k];
  const methods = (proc ? (locale === 'tr' ? null : c.steps) : c.methods) || [];
  const facts = FACT_KEYS.filter((f) => c.facts && c.facts[f]);
  const tm = settings?.treatment_media?.[k];
  const photo = typeof tm === 'string' && tm.startsWith('https://') ? tm : '';
  const has = (x) => Array.isArray(x) && x.length > 0;
  // Full article text from the old site (Turkish only), keyed by the Turkish procedure slug or "cat:<key>"
  const longKey = proc ? proc.slug?.tr : `cat:${k}`;
  const longMd = locale === 'tr' ? settings?.treatment_long?.[longKey] : '';
  const sections = [
    ...(proc ? [] : [['procs', pl.navList]]),
    ...(methods.length ? [['methods', proc ? pl.navSteps : t.nav.methods]] : []),
    ...(has(c.signs) ? [['signs', t.nav.signs]] : []),
    ...(has(c.suitYes) || has(c.suitNo) ? [['suit', t.nav.suit]] : []),
    ...(has(c.recovery) ? [['recovery', t.nav.rec]] : []),
    ...(c.risks ? [['risks', t.nav.risks]] : []),
    ...(longMd ? [['detail', LONG_H.tr]] : []),
    ...(has(c.faq) ? [['faq', t.nav.faq]] : []),
  ];

  return (
    <>
      {/* Hero */}
      <section className={photo ? 'hero tp-hero hero--photo' : 'hero tp-hero'}>
        <div className="hero-media" aria-hidden="true">{photo ? <HeroSlides slides={[{ url: photo, focus: 'center' }]} /> : <HeroLines />}</div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-in">
          <div className="hero-copy tp-hero-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href={`/${locale}`}>{t.home}</Link>
              <span aria-hidden="true">/</span>
              {proc ? (
                <>
                  <Link href={treatmentHref(locale, k)}>{d.treatments[k].n}</Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{c.name}</span>
                </>
              ) : (
                <span aria-current="page">{d.treatments[k].n}</span>
              )}
            </nav>
            <h1 className="tp-h1">{c.title}</h1>
            <p className="tp-intro">{c.intro}</p>
            {!proc ? (
              <ul className="tp-methods-mini">
                {procs.map((p) => (
                  <li key={p.key}>
                    <Link href={procHref(locale, k, p.key)}><Icon name="check" size={14} strokeWidth={2.4} /> {p[locale].name}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
            <ReviewChips settings={settings} t={h.reviews} className="reviews" />
          </div>
          <div className="hero-form" id="form">
            <HeroForm
              {...fp}
              idp="tf"
              variant="hero"
              initialCategory={k}
              procOptions={[...procs.map((p) => [p.key, p[locale].name]), ['unsure', pl.unsure]]}
              initialProc={proc ? proc.key : ''}
              bmiL={k === 'bariatric' ? BMI[locale] : null}
              withFiles
            />
          </div>
        </div>
      </section>

      {/* Quick facts (only those stated in the content) */}
      {facts.length ? (
        <section className="tp-facts-wrap">
          <div className="wrap">
            <dl className="tp-facts">
              {facts.map((f) => (
                <div key={f} className="tp-fact">
                  <span className="tp-fact-icon"><Icon name={FACT_ICONS[f]} size={18} /></span>
                  <dt>{t.facts[f]}</dt>
                  <dd>{c.facts[f]}</dd>
                </div>
              ))}
            </dl>
            <p className="tp-note">{t.factsNote}</p>
          </div>
        </section>
      ) : null}

      {/* In-page nav */}
      <nav className="tp-nav" aria-label={d.treatments[k].n}>
        <div className="wrap tp-nav-in">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </div>
      </nav>

      {k === 'bariatric' ? <BmiCalculator L={BMI[locale]} /> : null}

      {/* All procedures of this category (category pages only) */}
      {!proc ? (
        <section className="sec tp-sec" id="procs">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{pl.listH}</h2><p className="lead">{pl.listS}</p></div></div>
            <div className="tp-procs">
              {procs.map((p) => (
                <Link key={p.key} href={procHref(locale, k, p.key)} className="tp-proc">
                  <strong>{p[locale].name}</strong>
                  {p[locale].facts?.anesthesia ? (
                    <span className="tp-proc-facts">
                      <span><Icon name="pulse" size={14} /> {p[locale].facts.anesthesia}</span>
                    </span>
                  ) : null}
                  <span className="tp-proc-more">{pl.more} <Icon name="arrow" size={15} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Methods / steps */}
      {methods.length ? (
        <section className="sec tp-sec" id="methods">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{proc ? pl.stepsH : c.methodsH || t.methodsH}</h2><p className="lead">{proc ? pl.stepsS : c.methodsS || t.methodsS}</p></div></div>
            <div className="tp-mgrid">
              {methods.map(([name, text], i) => (
                <article key={name} className="tp-method">
                  <span className="tp-method-no">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Warning signs */}
      {has(c.signs) ? (
        <section className="sec sec--soft tp-sec" id="signs">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{t.signsH}</h2><p className="lead">{t.signsS}</p></div></div>
            <div className="tp-suit">
              <div className="tp-suit-card">
                <ul>{c.signs.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Suitability */}
      {has(c.suitYes) || has(c.suitNo) ? (
        <section className="sec sec--soft tp-sec" id="suit">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{t.suitH}</h2></div></div>
            <div className="tp-suit">
              {has(c.suitYes) ? (
                <div className="tp-suit-card">
                  <h3><span className="tp-dot tp-dot--ok"><Icon name="check" size={14} strokeWidth={2.6} /></span>{t.suitYes}</h3>
                  <ul>{c.suitYes.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              ) : null}
              {has(c.suitNo) ? (
                <div className="tp-suit-card">
                  <h3><span className="tp-dot">!</span>{t.suitNo}</h3>
                  <ul>{c.suitNo.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Course and results */}
      {has(c.recovery) ? (
        <section className="sec tp-sec" id="recovery">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{t.recH}</h2><p className="lead">{t.recS}</p></div></div>
            <ol className="tp-rec">
              {c.recovery.map(([when, text]) => (
                <li key={when}>
                  <span className="tp-rec-when">{when}</span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Risks */}
      {c.risks ? (
        <section className="sec sec--soft tp-sec" id="risks">
          <div className="wrap stack-xl">
            <div className="sh"><div className="sh-text"><h2 className="h2">{t.risksH}</h2></div></div>
            <p className="lead tp-risks">{c.risks}</p>
          </div>
        </section>
      ) : null}

      {longMd ? (
        <section className="sec tp-sec" id="detail">
          <div className="wrap tp-long">
            <h2 className="h2">{LONG_H.tr}</h2>
            <Markdown source={longMd} />
          </div>
        </section>
      ) : null}

      <Testimonials locale={locale} h={h} settings={settings} />

      {/* FAQ */}
      <section className="sec tp-sec" id="faq">
        <div className="wrap faq-wrap">
          {has(c.faq) ? (
            <>
              <h2 className="h2">{t.faqH}</h2>
              <div>
                {c.faq.map(([q, a]) => (
                  <details key={q} className="faq">
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </>
          ) : null}
          <p className="tp-disc">{t.disclaimer}</p>
        </div>
      </section>

      {/* CTA + related */}
      <section className="sec sec--soft">
        <div className="wrap stack-xl">
          <div className="tp-cta">
            <div>
              <h2 className="h2">{t.ctaH}</h2>
              <p className="lead">{t.ctaS}</p>
            </div>
            <a href="#form" className="btn btn--dark">{t.ctaBtn} <Icon name="arrow" size={16} /></a>
          </div>
          {proc ? (
            <div className="stack-lg">
              <h2 className="h3">{pl.relatedH}</h2>
              <div className="tp-related">
                <Link href={treatmentHref(locale, k)} className="tp-rel tp-rel--all">{d.treatments[k].n}: {pl.overview} <Icon name="arrow" size={14} /></Link>
                {procs.filter((p) => p.key !== proc.key).map((p) => (
                  <Link key={p.key} href={procHref(locale, k, p.key)} className="tp-rel">{p[locale].name}</Link>
                ))}
              </div>
            </div>
          ) : null}
          <div className="stack-lg">
            <h2 className="h3">{t.otherH}</h2>
            <div className="tp-other">
              {CATEGORY_KEYS.filter((x) => proc || x !== k).map((x) => (
                <Link key={x} href={treatmentHref(locale, x)} className="tp-other-link">
                  <span className="tcard-icon"><Icon name={x} size={22} strokeWidth={1.6} /></span>
                  <span>{d.treatments[x].n}</span>
                  <Icon name="arrow" size={16} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
