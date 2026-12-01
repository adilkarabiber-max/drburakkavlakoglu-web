'use client';

import { useState } from 'react';
import PickList from '@/components/PickList';
import Icon from '@/components/Icon';
import { attribution } from '@/components/SiteEvents';
import { DIAL, PHONE_PLACEHOLDER, DEFAULT_COUNTRY, countryOptions } from '@/lib/i18n';
import { trackLead, newEventId, adConsent } from '@/components/Consent';
import { useCountries } from '@/components/SiteConfig';
import { legalHref } from '@/lib/legal';

const T = {
  tr: { h: 'Sorunuz mu var?', s: 'Listede olmayan sorunuzu yazın, size dönüş yapalım.', q: 'Sorunuz', qPh: 'Sorunuzu kısaca yazın', errQ: 'Lütfen sorunuzu yazın.', priv: 'Aydınlatma metni' },
  en: { h: 'Have a question?', s: 'Ask anything not covered above and we will get back to you.', q: 'Your question', qPh: 'Type your question briefly', errQ: 'Please type your question.', priv: 'Privacy notice' },
  de: { h: 'Haben Sie eine Frage?', s: 'Stellen Sie Ihre Frage – wir melden uns bei Ihnen.', q: 'Ihre Frage', qPh: 'Ihre Frage kurz', errQ: 'Bitte geben Sie Ihre Frage ein.', priv: 'Datenschutzhinweise' },
  sq: { h: 'Keni një pyetje?', s: 'Shkruani pyetjen tuaj dhe do t’ju kontaktojmë.', q: 'Pyetja juaj', qPh: 'Shkruani shkurt pyetjen', errQ: 'Ju lutemi shkruani pyetjen.', priv: 'Njoftimi i privatësisë' },
  fr: { h: 'Une question ?', s: 'Posez votre question, nous vous recontacterons.', q: 'Votre question', qPh: 'Votre question en bref', errQ: 'Veuillez saisir votre question.', priv: 'Notice de confidentialité' },
  ru: { h: 'Есть вопрос?', s: 'Задайте вопрос — мы свяжемся с вами.', q: 'Ваш вопрос', qPh: 'Кратко опишите вопрос', errQ: 'Пожалуйста, введите вопрос.', priv: 'Уведомление о конфиденциальности' },
  ar: { h: 'هل لديك سؤال؟', s: 'اكتب سؤالك وسنتواصل معك.', q: 'سؤالك', qPh: 'اكتب سؤالك باختصار', errQ: 'يرجى كتابة سؤالك.', priv: 'إشعار الخصوصية' },
};

export default function AskForm({ locale, f }) {
  const L = T[locale] || T.en;
  const enabledCc = useCountries();
  const [country, setCountry] = useState(enabledCc.includes(DEFAULT_COUNTRY[locale]) ? DEFAULT_COUNTRY[locale] : enabledCc[0] || 'TR');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [q, setQ] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
    if (name.trim().length < 2) return setError(f.errName);
    if (digits.length < 6 || digits.length > 14) return setError(f.errTel);
    if (q.trim().length < 3) return setError(L.errQ);
    if (!consent) return setError(f.errConsent);
    setError('');
    setSending(true);
    try {
      const eventId = newEventId();
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale, category: 'question', full_name: name.trim(), phone_country: country, phone, whatsapp: true,
          consent, website, event_id: eventId, ad_consent: adConsent(),
          details: { note: q.trim() },
          source: { form: 'faq-ask', ...attribution(), page_path: window.location.pathname },
        }),
      });
      if (!res.ok) throw new Error('failed');
      setSent(true);
      trackLead('faq-ask', { treatment: 'question', eventId });
    } catch {
      setError(f.errSend);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="ask ask--done">
        <span className="done-icon" aria-hidden="true">✓</span>
        <div><strong>{f.doneH}</strong><p className="muted">{f.doneS}</p></div>
      </div>
    );
  }

  return (
    <form className="ask" onSubmit={onSubmit} noValidate aria-label={L.h} data-ev="faq-ask">
      <div className="ask-head">
        <h2>{L.h}</h2>
        <p className="muted">{L.s}</p>
      </div>
      <div className="ask-row">
        <input className="inp" type="text" autoComplete="name" aria-label={f.name} placeholder={f.name} value={name} onChange={(e) => setName(e.target.value)} />
        <div className="tel">
          <PickList variant="cc" value={country} onChange={setCountry} options={countryOptions(locale, enabledCc)} flags suffix={(c) => DIAL[c]} groups={[6]} searchPlaceholder={f.countrySearch || '…'} ariaLabel={`${f.cc}: ${DIAL[country]}`} />
          <input type="tel" inputMode="tel" autoComplete="tel-national" aria-label={f.tel} placeholder={PHONE_PLACEHOLDER[country]} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <input className="inp ask-q" type="text" aria-label={L.q} placeholder={L.qPh} maxLength={1000} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" className="btn btn--dark" disabled={sending}>{sending ? '…' : f.send}{sending ? null : <Icon name="arrow" size={16} />}</button>
      </div>
      <label className="hp" aria-hidden="true">Website<input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{f.consent} <a className="consent-link" href={legalHref(locale, 'privacy')} target="_blank" rel="noopener">{L.priv} ↗</a></span>
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </form>
  );
}
