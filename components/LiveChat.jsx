'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Icon from '@/components/Icon';
import { trackLead } from '@/components/Consent';

// Live support box: greeting → topic → "write on WhatsApp" button (prefilled with the topic).
// Without a WhatsApp number it falls back to the short form saved for the team. Replies written in the panel appear here while the visitor is on the site.
const KEY = 'esv-chat-v1';
const T = {
  de: {
    open: 'Live-Chat öffnen', close: 'Chat schließen', title: 'Esviora Live-Support', sub: 'Unser Team antwortet Ihnen persönlich.',
    hi: 'Hallo 👋 Wie können wir Ihnen helfen? Wählen Sie ein Thema:', other: 'Andere Frage',
    ask: 'Gerne! Hinterlassen Sie kurz Ihre Daten, dann meldet sich unser Team bei Ihnen.',
    name: 'Ihr Name', phone: 'Telefon / WhatsApp', msg: 'Ihre Nachricht', send: 'Senden',
    consent: 'Ich willige ein, dass Esviora meine Angaben (ggf. auch Gesundheitsdaten) zur Bearbeitung meiner Anfrage verarbeitet (Art. 9 DSGVO).',
    thanks: 'Vielen Dank! Ihre Nachricht ist bei uns angekommen. Unser Team meldet sich so schnell wie möglich.',
    wa: 'Auf WhatsApp weiterschreiben', reply: 'Nachricht schreiben…', err: 'Senden fehlgeschlagen. Bitte versuchen Sie es erneut.',
    need: 'Bitte Name, Telefonnummer und Einwilligung angeben.', topic: 'Thema', team: 'Esviora-Team', newchat: 'Neues Gespräch',
    waText: (n, t) => `Hallo, ich bin ${n}. Ich interessiere mich für: ${t}.`,
    waAsk: 'Gerne! Schreiben Sie uns direkt auf WhatsApp – unser Team antwortet Ihnen persönlich und in Ihrer Sprache.',
    waBtn: 'Auf WhatsApp schreiben', back: 'Anderes Thema wählen',
    waMsg: (t) => (t ? `Hallo, ich interessiere mich für: ${t}.` : 'Hallo, ich habe eine Frage.'),
  },
  tr: {
    open: 'Canlı desteği aç', close: 'Sohbeti kapat', title: 'Esviora Canlı Destek', sub: 'Ekibimiz size bizzat dönüş yapar.',
    hi: 'Merhaba 👋 Size nasıl yardımcı olabiliriz? Bir konu seçin:', other: 'Başka bir konu',
    ask: 'Memnuniyetle! Kısaca bilgilerinizi bırakın, ekibimiz size dönüş yapsın.',
    name: 'Adınız', phone: 'Telefon / WhatsApp', msg: 'Mesajınız', send: 'Gönder',
    consent: 'Talebimin işlenmesi için verdiğim bilgilerin (gerekirse sağlık verilerimin) Esviora tarafından işlenmesine açık rıza veriyorum (KVKK).',
    thanks: 'Teşekkürler! Mesajınız bize ulaştı. Ekibimiz en kısa sürede size dönüş yapacak.',
    wa: "WhatsApp'tan devam et", reply: 'Mesaj yazın…', err: 'Gönderilemedi. Lütfen tekrar deneyin.',
    need: 'Lütfen adınızı, telefon numaranızı yazın ve onay kutusunu işaretleyin.', topic: 'Konu', team: 'Esviora ekibi', newchat: 'Yeni görüşme',
    waText: (n, t) => `Merhaba, ben ${n}. ${t} hakkında bilgi almak istiyorum.`,
    waAsk: "Memnuniyetle! Bize doğrudan WhatsApp'tan yazın, ekibimiz size bizzat ve kendi dilinizde dönüş yapsın.",
    waBtn: "WhatsApp'tan yaz", back: 'Başka konu seç',
    waMsg: (t) => (t ? `Merhaba, ${t} hakkında bilgi almak istiyorum.` : 'Merhaba, bir sorum var.'),
  },
  en: {
    open: 'Open live chat', close: 'Close chat', title: 'Esviora Live Support', sub: 'Our team replies to you personally.',
    hi: 'Hello 👋 How can we help? Choose a topic:', other: 'Something else',
    ask: 'Happy to help! Leave your details and our team will get back to you.',
    name: 'Your name', phone: 'Phone / WhatsApp', msg: 'Your message', send: 'Send',
    consent: 'I consent to Esviora processing my details (including health data if needed) to handle my enquiry (Art. 9 GDPR).',
    thanks: 'Thank you! Your message has reached us. Our team will get back to you as soon as possible.',
    wa: 'Continue on WhatsApp', reply: 'Write a message…', err: 'Could not send. Please try again.',
    need: 'Please enter your name, phone number and tick the consent box.', topic: 'Topic', team: 'Esviora team', newchat: 'New conversation',
    waText: (n, t) => `Hello, I'm ${n}. I'd like information about ${t}.`,
    waAsk: 'Happy to help! Message us directly on WhatsApp – our team replies personally, in your language.',
    waBtn: 'Message us on WhatsApp', back: 'Choose another topic',
    waMsg: (t) => (t ? `Hello, I'd like information about ${t}.` : 'Hello, I have a question.'),
  },
  es: {
    open: 'Abrir chat en directo', close: 'Cerrar chat', title: 'Atención en directo Esviora', sub: 'Nuestro equipo le responde personalmente.',
    hi: 'Hola 👋 ¿En qué podemos ayudarle? Elija un tema:', other: 'Otra cosa',
    ask: '¡Con mucho gusto! Déjenos sus datos y nuestro equipo se pondrá en contacto con usted.',
    name: 'Su nombre', phone: 'Teléfono / WhatsApp', msg: 'Su mensaje', send: 'Enviar',
    consent: 'Consiento que Esviora trate mis datos (incluidos datos de salud si es necesario) para gestionar mi solicitud (art. 9 RGPD).',
    thanks: '¡Gracias! Hemos recibido su mensaje. Nuestro equipo le responderá lo antes posible.',
    wa: 'Continuar en WhatsApp', reply: 'Escriba un mensaje…', err: 'No se pudo enviar. Inténtelo de nuevo.',
    need: 'Introduzca su nombre y su teléfono y marque la casilla de consentimiento.', topic: 'Tema', team: 'Equipo Esviora', newchat: 'Nueva conversación',
    waText: (n, t) => `Hola, soy ${n}. Me gustaría recibir información sobre ${t}.`,
    waAsk: '¡Con mucho gusto! Escríbanos directamente por WhatsApp – nuestro equipo le responde personalmente.',
    waBtn: 'Escribir por WhatsApp', back: 'Elegir otro tema',
    waMsg: (t) => (t ? `Hola, me gustaría recibir información sobre ${t}.` : 'Hola, tengo una pregunta.'),
  },
};
const LOC = { de: 'de-DE', tr: 'tr-TR', en: 'en-GB', es: 'es-ES' };
const fmt = (d, l) => new Date(d).toLocaleTimeString(LOC[l] || 'en-GB', { hour: '2-digit', minute: '2-digit' });

export default function LiveChat({ locale, topics, wa }) {
  const t = T[locale] || T.en;
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('intro'); // intro | form | chat
  const [topic, setTopic] = useState('');
  const [f, setF] = useState({ name: '', phone: '', msg: '', ok: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [thread, setThread] = useState(null); // { id, token, name, topic }
  const [msgs, setMsgs] = useState([]);
  const [reply, setReply] = useState('');
  const [unread, setUnread] = useState(0);
  const end = useRef(null);
  const last = useRef(0);
  const sb = useRef(null);
  const client = () => (sb.current ||= createClient());

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s?.id && s?.token) { setThread(s); setStep('chat'); }
    } catch {}
    const o = () => setOpen(true);
    window.addEventListener('esv-chat-open', o);
    return () => window.removeEventListener('esv-chat-open', o);
  }, []);

  // Poll for new messages: every 4 s while open, every 30 s in the background
  useEffect(() => {
    if (!thread) return undefined;
    let stop = false;
    const tick = async () => {
      const { data, error } = await client().rpc('chat_fetch', { p_thread: thread.id, p_token: thread.token, p_after: last.current });
      if (stop) return;
      if (error) { if (/forbidden/.test(error.message)) { try { localStorage.removeItem(KEY); } catch {} setThread(null); setStep('intro'); } return; }
      if (data?.length) {
        last.current = data[data.length - 1].id;
        setMsgs((m) => [...m, ...data]);
        if (!open && data.some((x) => x.sender === 'staff')) setUnread((u) => u + data.filter((x) => x.sender === 'staff').length);
      }
    };
    tick();
    const iv = setInterval(tick, open ? 4000 : 30000);
    return () => { stop = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread, open]);

  useEffect(() => { if (open) setUnread(0); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, step, open]);

  const cc = () => { try { return (document.cookie.match(/(?:^|; )esv_cc=([A-Z]{2})/) || [])[1] || null; } catch { return null; } };

  const start = async (e) => {
    e.preventDefault();
    const digits = f.phone.replace(/\D/g, '');
    if (f.name.trim().length < 2 || digits.length < 6 || !f.ok) return setErr(t.need);
    setBusy(true);
    setErr('');
    const body = [topic ? `${t.topic}: ${topic}` : '', f.msg.trim()].filter(Boolean).join('\n') || topic || '—';
    const { data, error } = await client().rpc('chat_start', {
      p_name: f.name.trim(), p_contact: f.phone.trim(), p_locale: locale, p_page: location.pathname,
      p_country: cc(), p_message: body, p_consent: true,
    });
    setBusy(false);
    if (error || !data?.id) return setErr(t.err);
    const s = { id: data.id, token: data.token, name: f.name.trim(), topic };
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
    last.current = 0;
    setMsgs([]);
    setThread(s);
    setStep('chat');
    try { trackLead('chat', { treatment: topic }); } catch {}
  };

  const send = async (e) => {
    e.preventDefault();
    const m = reply.trim();
    if (!m || !thread) return;
    setReply('');
    const { error } = await client().rpc('chat_send', { p_thread: thread.id, p_token: thread.token, p_message: m });
    if (error) { setReply(m); setErr(t.err); }
  };

  const restart = () => {
    try { localStorage.removeItem(KEY); } catch {}
    setThread(null); setMsgs([]); setTopic(''); setF({ name: '', phone: '', msg: '', ok: false }); setStep('intro'); last.current = 0;
  };

  const waHref = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(t.waText(thread?.name || f.name || '', thread?.topic || topic || t.other))}` : '';

  return (
    <>
      <button type="button" className={`lc-fab${open ? ' lc-fab--on' : ''}`} aria-label={open ? t.close : t.open} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg className="lc-fab-ic" width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5c-4.97 0-9 3.36-9 7.5 0 2.2 1.14 4.18 2.96 5.55L5.2 20.2c-.1.45.38.8.78.56l3.6-2.18c.78.17 1.6.27 2.42.27 4.97 0 9-3.36 9-7.5S16.97 3.5 12 3.5z" fill="currentColor" /><path d="M8.2 9.6h7.6M8.2 12.6h4.8" stroke="#0E3272" strokeWidth="1.7" strokeLinecap="round" /></svg>
        )}
        {unread && !open ? <span className="lc-badge">{unread}</span> : null}
      </button>

      {open ? (
        <section className="lc" role="dialog" aria-label={t.title}>
          <header className="lc-head">
            <span className="lc-ava" aria-hidden="true"><Icon name="doctor" size={20} /></span>
            <span className="lc-ttl"><strong>{t.title}</strong><small><i className="lc-dot" /> {t.sub}</small></span>
            <button type="button" className="lc-x" onClick={() => setOpen(false)} aria-label={t.close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>

          <div className="lc-body">
            <p className="lc-msg lc-msg--in">{t.hi}</p>

            {step === 'intro' ? (
              <div className="lc-chips">
                {[...topics, t.other].map((x) => (
                  <button key={x} type="button" className="lc-chip" onClick={() => { setTopic(x === t.other ? '' : x); setStep(wa ? 'wa' : 'form'); }}>{x}</button>
                ))}
              </div>
            ) : null}

            {step === 'wa' ? (
              <>
                <p className="lc-msg lc-msg--out">{topic || t.other}</p>
                <p className="lc-msg lc-msg--in">{t.waAsk}</p>
                <a className="lc-wa lc-wa--big" href={`https://wa.me/${wa}?text=${encodeURIComponent(t.waMsg(topic))}`} target="_blank" rel="noopener noreferrer" data-ev="live_chat">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icons/whatsapp.webp" alt="" width="24" height="24" /> {t.waBtn}
                </a>
                <button type="button" className="lc-back" onClick={() => { setTopic(''); setStep('intro'); }}>← {t.back}</button>
              </>
            ) : null}

            {step === 'form' ? (
              <>
                {topic ? <p className="lc-msg lc-msg--out">{topic}</p> : null}
                <p className="lc-msg lc-msg--in">{t.ask}</p>
                <form className="lc-form" onSubmit={start}>
                  <input className="lc-inp" placeholder={t.name} value={f.name} maxLength={80} autoComplete="name" onChange={(e) => setF({ ...f, name: e.target.value })} />
                  <input className="lc-inp" placeholder={t.phone} value={f.phone} maxLength={30} type="tel" autoComplete="tel" onChange={(e) => setF({ ...f, phone: e.target.value })} />
                  <textarea className="lc-inp" placeholder={t.msg} value={f.msg} maxLength={1500} rows={2} onChange={(e) => setF({ ...f, msg: e.target.value })} />
                  <label className="lc-check"><input type="checkbox" checked={f.ok} onChange={(e) => setF({ ...f, ok: e.target.checked })} /> <span>{t.consent}</span></label>
                  {err ? <p className="lc-err" role="alert">{err}</p> : null}
                  <button type="submit" className="lc-send" disabled={busy}>{busy ? '…' : t.send}</button>
                </form>
              </>
            ) : null}

            {step === 'chat' ? (
              <>
                {msgs.map((m) => (
                  <div key={m.id} className={`lc-msg ${m.sender === 'visitor' ? 'lc-msg--out' : 'lc-msg--in'}`}>
                    {m.sender === 'staff' ? <b className="lc-who">{t.team}</b> : null}
                    {m.body}
                    <time>{fmt(m.created_at, locale)}</time>
                  </div>
                ))}
                {msgs.length && !msgs.some((m) => m.sender === 'staff') ? <p className="lc-msg lc-msg--in">{t.thanks}</p> : null}
                {waHref ? (
                  <a className="lc-wa" href={waHref} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} /> {t.wa}</a>
                ) : null}
              </>
            ) : null}
            <div ref={end} />
          </div>

          {step === 'chat' ? (
            <form className="lc-foot" onSubmit={send}>
              <input className="lc-inp" placeholder={t.reply} value={reply} maxLength={2000} onChange={(e) => setReply(e.target.value)} />
              <button type="submit" className="lc-sendic" aria-label={t.send}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
              <button type="button" className="lc-new" onClick={restart}>{t.newchat}</button>
            </form>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
