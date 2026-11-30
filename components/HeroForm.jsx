'use client';

import { attribution } from '@/components/SiteEvents';

import { useEffect, useState } from 'react';
import { bmiValue, BMI } from '@/lib/bmi';
import Link from 'next/link';
import Flag from '@/components/Flag';
import Icon from '@/components/Icon';
import PickList from '@/components/PickList';
import FileDrop, { filesPayload, filesBusy } from '@/components/FileDrop';
import { FL } from '@/lib/files';
import { CATEGORY_KEYS, DIAL, PHONE_PLACEHOLDER, DEFAULT_COUNTRY, countryOptions } from '@/lib/i18n';
import { trackLead, newEventId, adConsent } from '@/components/Consent';
import { useCountries, useWhatsApp } from '@/components/SiteConfig';
import { tx, withExtra } from '@/lib/tx';
import { legalHref } from '@/lib/legal';
const PRIV_LBL = { tr: 'Aydınlatma metni', en: 'Privacy notice', de: 'Datenschutzhinweise', es: 'Aviso de privacidad', sq: 'Njoftimi i privatësisë', fr: 'Notice de confidentialité', ru: 'Уведомление о конфиденциальности', ar: 'إشعار الخصوصية' };

const WA_TXT = withExtra({ de: 'Oder direkt per WhatsApp schreiben', tr: "Ya da WhatsApp'tan yazın", en: 'Or message us on WhatsApp' });

export default function HeroForm({ locale, t, errors, done, countries, treatmentNames, inquiryHref, residence: residenceAll = [], idp = 'hf', variant = 'card', initialCategory = '', procOptions = null, initialProc = '', bmiL: bmiProp = null, withFiles = false, listenBmi = false, noResidence = false }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const enabledCc = useCountries();
  const wa = useWhatsApp();
  const residence = residenceAll.filter(([c]) => enabledCc.includes(c));
  const [country, setCountry] = useState(enabledCc.includes(DEFAULT_COUNTRY[locale]) ? DEFAULT_COUNTRY[locale] : enabledCc[0] || 'DE');
  const ccOptions = countryOptions(locale, enabledCc);
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [proc, setProc] = useState(initialProc);
  const [files, setFiles] = useState([]);
  const [hCm, setHCm] = useState('');
  const [wKg, setWKg] = useState('');
  // Height / weight (optional) for obesity surgery: on bariatric pages or when that topic is chosen
  const bmiL = bmiProp || (category === 'bariatric' ? BMI[locale] || BMI.tr : null);
  const bmi = bmiL ? bmiValue(hCm, wKg) : 0;

  useEffect(() => {
    if (!bmiProp && !listenBmi) return undefined;
    const on = (e) => { setHCm(String(e.detail.h)); setWKg(String(e.detail.w)); if (!procOptions) setCategory((c) => c || 'bariatric'); };
    window.addEventListener('esv-bmi', on);
    return () => window.removeEventListener('esv-bmi', on);
  }, [bmiProp, listenBmi, procOptions]);
  const [residenceCountry, setResidenceCountry] = useState('');
  const [consent, setConsent] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
    if (name.trim().length < 2) return setError(errors.errName);
    if (digits.length < 6 || digits.length > 14) return setError(errors.errTel);
    if (!category || (procOptions && !proc)) return setError(t.treatment);
    if (!consent) return setError(errors.errConsent);
    if (filesBusy(files)) return setError((FL[locale] || FL.en).wait);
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
          treatment: procOptions ? (procOptions.find(([v]) => v === proc) || [])[1] : undefined,
          full_name: name.trim(),
          phone_country: country,
          phone,
          whatsapp: true,
          email: email.trim() || null,
          consent,
          marketing_consent: marketing,
          website,
          event_id: eventId,
          ad_consent: adConsent(),
          files: filesPayload(files),
          details: {
            ...(residenceCountry ? { residence_country: residenceCountry } : {}),
            ...(bmi ? { height_cm: Number(hCm), weight_kg: Number(wKg) } : {}),
          },
          source: {
            form: 'hero',
            ...attribution(),
            page_path: window.location.pathname,
          },
        }),
      });
      if (!res.ok) throw new Error('failed');
      setSent(true);
      trackLead(`hero-${variant}`, { treatment: category, eventId });
    } catch {
      setError(errors.errSend);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className={`hform hform--${variant} hform--done`}>
        <span className="done-icon" aria-hidden="true">✓</span>
        <h2 className="hform-title">{done.h}</h2>
        <p className="muted">{done.s}</p>
      </div>
    );
  }

  return (
    <form className={`hform hform--${variant}`} onSubmit={onSubmit} noValidate aria-label={t.title} data-ev={`hero-${variant}`}>
      <div className="hform-head">
        <div>
          <h2 className="hform-title">{t.title}</h2>
          <p className="hform-sub">{t.sub}</p>
        </div>
      </div>

      <div className="fl">
        <label htmlFor={`${idp}-name`}>{t.name}</label>
        <div className="inp-ic">
          <Icon name="user" size={18} />
          <input id={`${idp}-name`} className="inp" type="text" autoComplete="name" placeholder={t.namePh || ''} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </div>

      <div className="fl" style={{ position: 'relative' }}>
        <label htmlFor={`${idp}-phone`}>{t.phone}</label>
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
            id={`${idp}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={PHONE_PLACEHOLDER[country]}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      {variant === 'hero' ? null : (
        <div className="fl">
          <label htmlFor={`${idp}-email`}>{t.email}</label>
          <input id={`${idp}-email`} className="inp" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      )}

      {bmiL ? (
        <div className="frow frow--bmi">
          <div className="fl">
            <label htmlFor={`${idp}-h`}>{bmiL.height}</label>
            <div className="bmi-inp">
              <input id={`${idp}-h`} className="inp" type="number" inputMode="numeric" min="120" max="230" placeholder="170" value={hCm} onChange={(e) => setHCm(e.target.value)} />
              <span>{bmiL.cm}</span>
            </div>
          </div>
          <div className="fl">
            <label htmlFor={`${idp}-w`}>{bmiL.weight}</label>
            <div className="bmi-inp">
              <input id={`${idp}-w`} className="inp" type="number" inputMode="numeric" min="30" max="350" placeholder="110" value={wKg} onChange={(e) => setWKg(e.target.value)} />
              <span>{bmiL.kg}</span>
            </div>
          </div>
          <div className="fl hform-bmi" aria-live="polite">
            <label>{bmiL.short}</label>
            <strong>{bmi ? bmi.toFixed(1) : '–'}</strong>
          </div>
        </div>
      ) : null}

      <div className={noResidence ? 'frow frow--one' : 'frow'}>
        {residence.length && !noResidence ? (
          <div className="fl">
            <label htmlFor={`${idp}-country`}>{t.countryShort || t.country}</label>
            <PickList
              id={`${idp}-country`}
              icon="globe"
              flags
              value={residenceCountry}
              onChange={setResidenceCountry}
              placeholder={t.countryPh || '–'}
              searchPlaceholder={t.countrySearch || '…'}
              options={[...residence, ['OTHER', t.otherCountry]]}
              groups={residence.length > 6 ? [6, residence.length] : [residence.length]}
            />
          </div>
        ) : null}
        <div className="fl">
          <label htmlFor={`${idp}-treat`}>{t.treatmentShort || t.treatment}</label>
          <PickList
            id={`${idp}-treat`}
            icon="medplus"
            value={procOptions ? proc : category}
            onChange={procOptions ? setProc : setCategory}
            placeholder={t.treatPh || '–'}
            options={procOptions || CATEGORY_KEYS.map((k) => [k, treatmentNames[k]])}
            groups={procOptions ? [procOptions.length - 1] : undefined}
          />
        </div>
      </div>

      {withFiles ? <FileDrop locale={locale} id={`${idp}-files`} files={files} setFiles={setFiles} /> : null}

      <label className="hp" aria-hidden="true">
        Website
        <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>

      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{t.consent} <a className="consent-link" href={legalHref(locale, 'privacy')} target="_blank" rel="noopener">{PRIV_LBL[locale] || PRIV_LBL.en} ↗</a></span>
      </label>
      <label className="consent">
        <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
        <span>{t.marketing}</span>
      </label>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn--dark btn--block hform-send" disabled={sending}>
        {sending ? '…' : t.send}{sending ? null : <Icon name="arrow" size={17} />}
      </button>
      <Link href={inquiryHref} className="hform-more">
        {t.more} →
      </Link>
      {wa ? (
        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="hform-wa" data-ev={`form_${idp}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/whatsapp.webp" alt="" width="20" height="20" />
          {WA_TXT[locale] || WA_TXT.en}
        </a>
      ) : null}
    </form>
  );
}
