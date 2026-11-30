'use client';

import { useState } from 'react';
import Flag from '@/components/Flag';
import PickList from '@/components/PickList';
import FileDrop, { filesPayload, filesBusy } from '@/components/FileDrop';
import { FL } from '@/lib/files';
import { CATEGORY_KEYS, DIAL, PHONE_PLACEHOLDER, DEFAULT_COUNTRY, countryOptions } from '@/lib/i18n';
import { trackLead, newEventId, adConsent } from '@/components/Consent';
import { sendEvent, attribution } from '@/components/SiteEvents';
import { useCountries } from '@/components/SiteConfig';
import { legalHref } from '@/lib/legal';
const PRIV_LBL = { tr: 'Aydınlatma metni', en: 'Privacy notice', de: 'Datenschutzhinweise', es: 'Aviso de privacidad', sq: 'Njoftimi i privatësisë', fr: 'Notice de confidentialité', ru: 'Уведомление о конфиденциальности', ar: 'إشعار الخصوصية' };

const NORWOOD = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export default function InquiryForm({ locale, t, countries, treatmentNames, initialCategory }) {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState(initialCategory || 'bariatric');
  const [sub, setSub] = useState(0);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [comorbs, setComorbs] = useState([]);
  const [norwood, setNorwood] = useState(2);
  const [dental, setDental] = useState('');
  const [note, setNote] = useState('');
  const [files, setFiles] = useState([]);
  const [when, setWhen] = useState(1);
  const [name, setName] = useState('');
  const enabledCc = useCountries();
  const [country, setCountry] = useState(enabledCc.includes(DEFAULT_COUNTRY[locale]) ? DEFAULT_COUNTRY[locale] : enabledCc[0] || 'DE');
  const ccOptions = countryOptions(locale, enabledCc);
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState(true);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [website, setWebsite] = useState(''); // honeypot
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const subs = t.subs[category] || [];
  const h = Number(height);
  const w = Number(weight);
  const bmi = h > 0 && w > 0 ? w / Math.pow(h / 100, 2) : 0;

  function toggleComorb(c) {
    setComorbs((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function validateContact() {
    if (name.trim().length < 2) return t.errName;
    const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
    if (digits.length < 6 || digits.length > 14) return t.errTel;
    if (!consent) return t.errConsent;
    return '';
  }

  async function submit() {
    const msg = validateContact();
    if (msg) {
      setError(msg);
      return;
    }
    if (filesBusy(files)) {
      setError((FL[locale] || FL.en).wait);
      return;
    }
    setError('');
    setSending(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const eventId = newEventId();
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          category,
          treatment: subs[sub] || null,
          preferred_period: t.whens[when],
          full_name: name.trim(),
          phone_country: country,
          phone: phone,
          whatsapp,
          email: email.trim() || null,
          consent,
          website,
          event_id: eventId,
          ad_consent: adConsent(),
          files: filesPayload(files),
          details: {
            height_cm: category === 'bariatric' && h ? h : undefined,
            weight_kg: category === 'bariatric' && w ? w : undefined,
            comorbidities: category === 'bariatric' && comorbs.length ? comorbs : undefined,
            norwood: category === 'hair' ? norwood + 1 : undefined,
            dental_situation: category === 'dental' && dental ? dental : undefined,
            note: note.trim() || undefined,
          },
          source: {
            ...attribution(),
            page_path: window.location.pathname,
          },
        }),
      });
      if (!res.ok) throw new Error('send failed');
      setDone(true);
      trackLead('inquiry', { treatment: category, eventId });
    } catch {
      setError(t.errSend);
    } finally {
      setSending(false);
    }
  }

  function next() {
    setError('');
    if (step < 3) {
      setStep(step + 1);
      sendEvent('form_step', `inquiry-${step + 1}`);
    }
    else submit();
  }

  if (done) {
    return (
      <div className="form-card done">
        <span className="done-icon" aria-hidden="true">✓</span>
        <h2 className="h2 h2--sm">{t.doneH}</h2>
        <p className="muted">{t.doneS}</p>
      </div>
    );
  }

  const stepNo = Math.min(step, 3);

  return (
    <form
      data-ev="inquiry"
      className="form-card"
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
      noValidate
    >
      <ol className="stepper" aria-label={`${t.step} ${stepNo} / 3`}>
        {t.stepNames.map((n, i) => (
          <li
            key={n}
            className={i + 1 < stepNo ? 'stepper-item stepper-item--done' : i + 1 === stepNo ? 'stepper-item stepper-item--on' : 'stepper-item'}
            aria-current={i + 1 === stepNo ? 'step' : undefined}
          >
            <span className="stepper-dot">{i + 1 < stepNo ? '✓' : i + 1}</span>
            <span className="stepper-label">{n}</span>
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <fieldset className="fs">
          <legend className="legend">{t.q1}</legend>
          <div className="grid g3 chips">
            {CATEGORY_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                className={category === k ? 'chip chip--on' : 'chip'}
                aria-pressed={category === k}
                onClick={() => {
                  setCategory(k);
                  setSub(0);
                }}
              >
                <span>{treatmentNames[k]}</span>
                <span className="chip-check" aria-hidden="true">✓</span>
              </button>
            ))}
          </div>
          {subs.length ? (
            <>
              <span className="label">{t.q1b}</span>
              <div className="row wrap-row">
                {subs.map((s, i) => (
                  <button key={s} type="button" className={sub === i ? 'pillbtn pillbtn--on' : 'pillbtn'} aria-pressed={sub === i} onClick={() => setSub(i)}>
                    {s}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </fieldset>
      ) : null}

      {step === 2 ? (
        <fieldset className="fs">
          <legend className="legend">{t.q2}</legend>
          {category === 'bariatric' ? (
            <>
              <div className="grid g3 align-end">
                <label className="field">
                  {t.height}
                  <input className="inp" type="number" inputMode="numeric" min="120" max="230" value={height} onChange={(e) => setHeight(e.target.value)} />
                </label>
                <label className="field">
                  {t.weight}
                  <input className="inp" type="number" inputMode="numeric" min="40" max="350" value={weight} onChange={(e) => setWeight(e.target.value)} />
                </label>
                <div className="bmi" aria-live="polite">
                  <span>BMI</span>
                  <strong>{bmi ? bmi.toFixed(1) : '–'}</strong>
                </div>
              </div>
              <span className="label">{t.comorb}</span>
              <div className="row wrap-row">
                {t.comorbs.map((c) => (
                  <label key={c} className="checkpill">
                    <input type="checkbox" checked={comorbs.includes(c)} onChange={() => toggleComorb(c)} /> {c}
                  </label>
                ))}
              </div>
            </>
          ) : null}
          {category === 'hair' ? (
            <>
              <span className="label">{t.norwood}</span>
              <div className="grid g7">
                {NORWOOD.map((n, i) => (
                  <button key={n} type="button" className={norwood === i ? 'chip chip--on chip--center' : 'chip chip--center'} aria-pressed={norwood === i} onClick={() => setNorwood(i)}>
                    {n}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {category === 'dental' ? (
            <>
              <span className="label">{t.dentQ}</span>
              <div className="row wrap-row">
                {t.dentOpts.map((o) => (
                  <label key={o} className="checkpill">
                    <input type="radio" name="dental" checked={dental === o} onChange={() => setDental(o)} /> {o}
                  </label>
                ))}
              </div>
            </>
          ) : null}
          <label className="field">
            {t.otherQ}
            <textarea className="inp" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <span className="label">{t.when}</span>
          <div className="row wrap-row">
            {t.whens.map((x, i) => (
              <button key={x} type="button" className={when === i ? 'pillbtn pillbtn--on' : 'pillbtn'} aria-pressed={when === i} onClick={() => setWhen(i)}>
                {x}
              </button>
            ))}
          </div>
          <FileDrop locale={locale} id="inq-files" files={files} setFiles={setFiles} />
        </fieldset>
      ) : null}

      {step === 3 ? (
        <fieldset className="fs">
          <legend className="legend">{t.q3}</legend>
          <label className="field">
            {t.name}
            <input className="inp" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="field" style={{ position: 'relative' }}>
            <span id="tel-label">{t.tel}</span>
            <div className="tel">
              <PickList
                variant="cc"
                value={country}
                onChange={setCountry}
                options={ccOptions}
                flags
                suffix={(c) => DIAL[c]}
                groups={[6]}
                searchPlaceholder={t.countrySearch || '…'}
                ariaLabel={`${t.cc || t.phone}: ${DIAL[country]}`}
              />
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                aria-labelledby="tel-label"
                placeholder={PHONE_PLACEHOLDER[country]}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <span className="hint">{t.ccHint}</span>
          </div>
          <label className="checkline">
            <input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /> {t.wa}
          </label>
          <label className="field">
            {t.mail}
            <input className="inp" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="hp" aria-hidden="true">
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
          <label className="checkline checkline--small">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>{t.consent} <a className="consent-link" href={legalHref(locale, 'privacy')} target="_blank" rel="noopener">{PRIV_LBL[locale] || PRIV_LBL.en} ↗</a></span>
          </label>
        </fieldset>
      ) : null}

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-nav">
        <button
          type="button"
          className="btn btn--ghost"
          style={{ visibility: step === 1 ? 'hidden' : 'visible' }}
          onClick={() => {
            setError('');
            setStep(Math.max(1, step - 1));
          }}
        >
          {t.back}
        </button>
        <button type="submit" className={step === 3 ? 'btn btn--primary' : 'btn btn--dark'} disabled={sending}>
          {sending ? t.sending : step === 3 ? t.send : t.next}
        </button>
      </div>
      <span className="hint center-text">{t.secure}</span>
    </form>
  );
}
