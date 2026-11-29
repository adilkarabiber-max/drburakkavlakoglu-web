'use client';

import { logContact } from '@/app/admin/crm/actions';
import Icon from '@/components/Icon';

// Call / WhatsApp buttons built from the patient's number; each click is logged in the patient history.
export default function ContactButtons({ id, phone, whatsapp = true, size = 'md' }) {
  if (!phone) return null;
  const digits = String(phone).replace(/\D/g, '');
  const log = (kind) => {
    logContact(id, kind).catch(() => {});
  };
  const sm = size === 'sm';
  return (
    <span className={`cbtns${sm ? ' cbtns--sm' : ''}`}>
      <a className={sm ? 'cbtn cbtn--call' : 'btn btn--ghost'} href={`tel:+${digits}`} onClick={() => log('call')} title={`Ara: +${digits}`} aria-label={`Ara: +${digits}`}>
        <Icon name="phone" size={sm ? 15 : 18} />{sm ? null : 'Ara'}
      </a>
      {whatsapp ? (
        <a className={sm ? 'cbtn cbtn--wa' : 'btn btn--wa'} href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" onClick={() => log('whatsapp')} title="WhatsApp’tan yaz" aria-label="WhatsApp’tan yaz">
          <Icon name="whatsapp" size={sm ? 15 : 18} />{sm ? null : 'WhatsApp'}
        </a>
      ) : null}
    </span>
  );
}
