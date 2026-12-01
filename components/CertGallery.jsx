'use client';

import { useEffect, useState } from 'react';

const N = 49;
const SRC = Array.from({ length: N }, (_, i) => `/img/cert/c${String(i + 1).padStart(2, '0')}.webp`);
const PDF = '/docs/burak-kavlakoglu-sertifikalar.pdf';
const T = {
  tr: { h: 'Sertifikalar', p: 'Katıldığı kongre, kurs ve eğitimlerden belgeler.', more: 'Tümünü göster', less: 'Daha az göster', pdf: 'Tümünü PDF olarak aç', alt: 'Sertifika', close: 'Kapat', prev: 'Önceki', next: 'Sonraki' },
  en: { h: 'Certificates', p: 'Certificates from congresses, courses and training programmes.', more: 'Show all', less: 'Show less', pdf: 'Open all as PDF', alt: 'Certificate', close: 'Close', prev: 'Previous', next: 'Next' },
  de: { h: 'Zertifikate', p: 'Nachweise über Kongresse, Kurse und Fortbildungen.', more: 'Alle anzeigen', less: 'Weniger anzeigen', pdf: 'Alle als PDF öffnen', alt: 'Zertifikat', close: 'Schließen', prev: 'Zurück', next: 'Weiter' },
  sq: { h: 'Certifikatat', p: 'Dëshmi nga kongrese, kurse dhe trajnime.', more: 'Shfaq të gjitha', less: 'Shfaq më pak', pdf: 'Hap të gjitha si PDF', alt: 'Certifikatë', close: 'Mbyll', prev: 'E mëparshmja', next: 'Tjetra' },
  fr: { h: 'Certificats', p: 'Attestations de congrès, de cours et de formations.', more: 'Tout afficher', less: 'Afficher moins', pdf: 'Ouvrir tout en PDF', alt: 'Certificat', close: 'Fermer', prev: 'Précédent', next: 'Suivant' },
  ru: { h: 'Сертификаты', p: 'Сертификаты конгрессов, курсов и программ обучения.', more: 'Показать все', less: 'Свернуть', pdf: 'Открыть все в PDF', alt: 'Сертификат', close: 'Закрыть', prev: 'Назад', next: 'Далее' },
  ar: { h: 'الشهادات', p: 'شهادات من المؤتمرات والدورات والبرامج التدريبية.', more: 'عرض الكل', less: 'عرض أقل', pdf: 'فتح الكل بصيغة PDF', alt: 'شهادة', close: 'إغلاق', prev: 'السابق', next: 'التالي' },
};

export default function CertGallery({ locale }) {
  const t = T[locale] || T.en;
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    if (open < 0) return undefined;
    const k = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % N);
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + N) % N);
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]);
  const list = all ? SRC : SRC.slice(0, 12);
  return (
    <div className="bio-card" id="certificates">
      <div className="cert-head">
        <div>
          <h2 className="h2">{t.h} <span className="cert-n">{N}</span></h2>
          <p className="muted">{t.p}</p>
        </div>
        <a className="btn btn--ghost" href={PDF} target="_blank" rel="noopener">{t.pdf} ↗</a>
      </div>
      <ul className="cert-grid">
        {list.map((src, i) => (
          <li key={src}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`${t.alt} ${i + 1}`}>
              <img src={src} alt={`${t.alt} ${i + 1}`} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <div className="cert-more">
        <button type="button" className="btn btn--ghost" onClick={() => setAll((v) => !v)}>{all ? t.less : `${t.more} (${N})`}</button>
      </div>
      {open >= 0 ? (
        <div className="bag-lb" role="dialog" aria-modal="true" onClick={() => setOpen(-1)}>
          <img src={SRC[open]} alt={`${t.alt} ${open + 1}`} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 'min(94vw, 1000px)' }} />
          <button type="button" className="bag-lb-x" onClick={() => setOpen(-1)} aria-label={t.close}>×</button>
          <button type="button" className="bag-lb-p" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i - 1 + N) % N); }} aria-label={t.prev}>‹</button>
          <button type="button" className="bag-lb-n" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % N); }} aria-label={t.next}>›</button>
        </div>
      ) : null}
    </div>
  );
}
