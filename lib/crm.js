// CRM helpers (admin only)
export const SOURCES = {
  web: 'Web sitesi',
  phone: 'Telefon',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  meta: 'Meta form',
  chat: 'Canlı destek',
  referral: 'Tavsiye',
  walkin: 'Ofis ziyareti',
  partner: 'Partner / acente',
  other: 'Diğer',
};
export const sourceOf = (lead) => (lead?.source?.channel && SOURCES[lead.source.channel] ? lead.source.channel : 'web');

// Stage hints shown on the board
export const STAGE_HINT = {
  new: 'Henüz dönüş yapılmadı',
  contacted: 'İlk görüşme yapıldı',
  medical_review: 'Belgeler doktorda',
  offer_sent: 'Teklif iletildi',
  booked: 'Tarih kesinleşti',
  completed: 'Tedavi tamamlandı',
  lost: 'Vazgeçti / ulaşılamadı',
};
