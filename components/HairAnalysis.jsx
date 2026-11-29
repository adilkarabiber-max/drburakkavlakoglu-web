'use client';
// "Online hair analysis" section with a 3-step lead form (hair pages only)

import { useState } from 'react';
import Icon from '@/components/Icon';
import PickList from '@/components/PickList';
import FileDrop, { filesPayload, filesBusy } from '@/components/FileDrop';
import { FL } from '@/lib/files';
import { DIAL, PHONE_PLACEHOLDER, DEFAULT_COUNTRY, countryOptions } from '@/lib/i18n';
import { trackLead } from '@/components/Consent';
import { sendEvent, attribution } from '@/components/SiteEvents';
import { useCountries } from '@/components/SiteConfig';

const S = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const AREA_ART = {
  // front view, receding hairline
  hairline: (
    <svg {...S}>
      <path d="M6 20v-7a6 6 0 0112 0v7" />
      <path d="M8.2 10.2c1.1-.9 2.4-1.4 3.8-1.4s2.7.5 3.8 1.4" strokeDasharray="1.2 2.2" />
      <path d="M6 14.5c-.9 0-1.5.7-1.5 1.5s.6 1.5 1.5 1.5M18 14.5c.9 0 1.5.7 1.5 1.5s-.6 1.5-1.5 1.5" />
    </svg>
  ),
  // top view, thinning crown
  crown: (
    <svg {...S}>
      <ellipse cx="12" cy="12" rx="7.5" ry="8.5" />
      <circle cx="12" cy="11" r="2.6" strokeDasharray="1.2 2" />
      <path d="M12 3.5v2.2M12 18.3v2.2" />
    </svg>
  ),
  // general thinning
  diffuse: (
    <svg {...S}>
      <path d="M6 20v-7a6 6 0 0112 0v7" />
      <path d="M9.5 9.5h.01M12 8.5h.01M14.5 9.5h.01M8.5 12h.01M11 11.5h.01M13 11.5h.01M15.5 12h.01M10 14h.01M14 14h.01" strokeWidth="2.2" />
    </svg>
  ),
  // beard and eyebrows
  beardbrow: (
    <svg {...S}>
      <path d="M5 7.5c1.6-1.2 3.6-1.5 5.5-.8M13.5 6.7c1.9-.7 3.9-.4 5.5.8" />
      <path d="M6 11c0 5 2.7 9 6 9s6-4 6-9" />
      <path d="M9 15.5c.9.8 1.9 1.2 3 1.2s2.1-.4 3-1.2" />
    </svg>
  ),
};
const GENDER_ART = {
  male: (
    <svg {...S}><circle cx="10" cy="14" r="5" /><path d="M13.5 10.5L19 5M15 5h4v4" /></svg>
  ),
  female: (
    <svg {...S}><circle cx="12" cy="9" r="5" /><path d="M12 14v7M9 18h6" /></svg>
  ),
  na: (
    <svg {...S}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" /></svg>
  ),
};

const AREAS = ['hairline', 'crown', 'diffuse', 'beardbrow'];
const GENDERS = ['male', 'female', 'na'];

export default function HairAnalysis({ locale, L, form, errors, wa, initialArea = '' }) {
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState('');
  const [area, setArea] = useState(initialArea);
  const [age, setAge] = useState(32);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const enabledCc = useCountries();
  const [country, setCountry] = useState(enabledCc.includes(DEFAULT_COUNTRY[locale]) ? DEFAULT_COUNTRY[locale] : enabledCc[0] || 'DE');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const ccOptions = countryOptions(locale, enabledCc);

  function next() {
    if (step === 1 && !gender) return setError(L.pick);
    if (step === 2 && !area) return setError(L.pick);
    setError('');
    setStep(step + 1);
    sendEvent('form_step', `hair-${step + 1}`);
  }

  async function submit(e) {
    e.preventDefault();
    const name = `${first.trim()} ${last.trim()}`.trim();
    const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
    if (first.trim().length < 1 || name.length < 2) return setError(errors.errName);
    if (digits.length < 6 || digits.length > 14) return setError(errors.errTel);
    if (!consent) return setError(errors.errConsent);
    if (filesBusy(files)) return setError((FL[locale] || FL.en).wait);
    setError('');
    setSending(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          category: 'hair',
          treatment: `${L.treatment}: ${L.areas[area]}`,
          full_name: name,
          phone_country: country,
          phone,
          whatsapp: true,
          email: email.trim() || null,
          consent,
          marketing_consent: marketing,
          website,
          files: filesPayload(files),
          details: { gender, hair_area: area, age },
          source: {
            form: 'hair-analysis',
            ...attribution(),
            page_path: window.location.pathname,
          },
        }),
      });
      if (!res.ok) throw new Error('failed');
      setSent(true);
      trackLead('hair', { treatment: 'hair' });
    } catch {
      setError(errors.errSend);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="sec ha" id="hair-analysis">
      <div className="wrap ha-in">
        <div className="ha-copy">
          <span className="ha-eyebrow">{L.eyebrow}</span>
          <h2 className="h2 ha-h">{L.h}</h2>
          <p className="lead">{L.lead}</p>
          <ol className="ha-steps">
            {L.steps.map((s, i) => (
              <li key={s}>
                <span className="ha-no">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className="ha-ctas">
            <a href="#ha-card" className="btn btn--dark">{L.start} <Icon name="arrow" size={16} /></a>
            {wa ? (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">{L.wa}</a>
            ) : null}
          </div>
          <p className="ha-trust"><Icon name="shield" size={16} /> {L.trust}</p>
        </div>

        <div className="ha-card" id="ha-card">
          {sent ? (
            <div className="ha-done">
              <span className="done-icon" aria-hidden="true">✓</span>
              <h3>{L.doneH}</h3>
              <p>{L.doneP}</p>
            </div>
          ) : (
            <form onSubmit={step === 3 ? submit : (e) => { e.preventDefault(); next(); }} noValidate aria-label={L.h} data-ev="hair">
              <div className="ha-top">
                <img className="ha-brand" src="/logo-esviora-200.png" alt="Esviora Health Travel" width="114" height="32" />
                <span className="ha-badge"><Icon name="shield" size={14} /> {L.badge}</span>
              </div>
              <div className="ha-progress" aria-hidden="true"><span style={{ width: `${(step / 3) * 100}%` }} /></div>
              <div className="ha-stepline">
                <span>{L.step} {step} · {L.stepNames[step - 1]}</span>
                <span>{step} / 3</span>
              </div>

              {step === 1 ? (
                <div className="ha-body">
                  <h3 className="ha-q">{L.s1h}</h3>
                  <p className="ha-sub">{L.s1p}</p>
                  <ul className="ha-chips">
                    {L.chips.map((c, i) => (
                      <li key={c}><span className="ha-tile ha-tile--sm"><Icon name={['calendar', 'stetho', 'hair', 'check'][i]} size={15} /></span> {c}</li>
                    ))}
                  </ul>
                  <p className="ha-label">{L.genderQ}</p>
                  <div className="ha-opts ha-opts--3" role="radiogroup" aria-label={L.genderQ}>
                    {GENDERS.map((g) => (
                      <button key={g} type="button" role="radio" aria-checked={gender === g} className={`ha-opt${gender === g ? ' ha-opt--on' : ''}`} onClick={() => { setGender(g); setError(''); }}>
                        <span className="ha-pic"><img src={`/icons/hair/${g}.png`} alt="" loading="lazy" /></span>
                        <span>{L.genders[g]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="ha-body">
                  <h3 className="ha-q">{L.s2h}</h3>
                  <p className="ha-sub">{L.s2p}</p>
                  <div className="ha-opts ha-opts--2" role="radiogroup" aria-label={L.s2h}>
                    {AREAS.map((a) => (
                      <button key={a} type="button" role="radio" aria-checked={area === a} className={`ha-opt ha-opt--area${area === a ? ' ha-opt--on' : ''}`} onClick={() => { setArea(a); setError(''); }}>
                        <span className="ha-pic ha-pic--lg"><img src={`/icons/hair/${a}.png`} alt="" loading="lazy" /></span>
                        <span>{L.areas[a]}</span>
                      </button>
                    ))}
                  </div>
                  <div className="ha-age">
                    <div className="ha-age-row">
                      <label htmlFor="ha-age">{L.ageQ}</label>
                      <div className="ha-stepper">
                        <button type="button" aria-label="-" onClick={() => setAge(Math.max(18, age - 1))}>−</button>
                        <strong>{age}</strong>
                        <button type="button" aria-label="+" onClick={() => setAge(Math.min(75, age + 1))}>+</button>
                        <span>{L.ageUnit}</span>
                      </div>
                    </div>
                    <input id="ha-age" type="range" min="18" max="75" value={age} onChange={(e) => setAge(Number(e.target.value))} style={{ '--p': `${((age - 18) / 57) * 100}%` }} />
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="ha-body">
                  <h3 className="ha-q">{L.s3h}</h3>
                  <p className="ha-sub">{L.s3p}</p>
                  <div className="ha-grid2">
                    <div className="fl">
                      <label htmlFor="ha-first">{L.first}</label>
                      <input id="ha-first" className="inp" autoComplete="given-name" placeholder={L.firstPh} value={first} onChange={(e) => setFirst(e.target.value)} />
                    </div>
                    <div className="fl">
                      <label htmlFor="ha-last">{L.last}</label>
                      <input id="ha-last" className="inp" autoComplete="family-name" placeholder={L.lastPh} value={last} onChange={(e) => setLast(e.target.value)} />
                    </div>
                  </div>
                  <div className="fl" style={{ position: 'relative' }}>
                    <label htmlFor="ha-phone">{L.phone}</label>
                    <div className="tel">
                      <PickList variant="cc" value={country} onChange={setCountry} options={ccOptions} flags suffix={(c) => DIAL[c]} groups={[6]} searchPlaceholder={form.countrySearch || '…'} ariaLabel={`${L.phone}: ${DIAL[country]}`} />
                      <input id="ha-phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder={PHONE_PLACEHOLDER[country]} value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                  </div>
                  <div className="fl">
                    <label htmlFor="ha-email">{L.email}</label>
                    <input id="ha-email" className="inp" type="email" autoComplete="email" placeholder={L.emailPh} value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <FileDrop locale={locale} id="ha-files" files={files} setFiles={setFiles} />
                  <label className="hp" aria-hidden="true">
                    Website
                    <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                  <label className="consent">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span>{form.consent}</span>
                  </label>
                  <label className="consent">
                    <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                    <span>{form.marketing}</span>
                  </label>
                </div>
              ) : null}

              {error ? <p className="form-error" role="alert">{error}</p> : null}

              <div className="ha-nav">
                {step > 1 ? (
                  <button type="button" className="ha-back" onClick={() => { setError(''); setStep(step - 1); }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                    {L.back}
                  </button>
                ) : <span />}
                <button type="submit" className="btn btn--dark" disabled={sending}>
                  {sending ? '…' : step === 3 ? L.send : L.next} {sending ? null : <Icon name="arrow" size={16} />}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
