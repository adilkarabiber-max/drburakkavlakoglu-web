// CRM helpers (admin only)
export const SOURCES = {
  web: 'Web sitesi',
  phone: 'Telefon',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  meta: 'Meta form',
  referral: 'Tavsiye',
  walkin: 'Ofis ziyareti',
  partner: 'Partner / acente',
  other: 'Diğer',
};
export const sourceOf = (lead) => (lead?.source?.channel && SOURCES[lead.source.channel] ? lead.source.channel : 'web');

// Stage hints shown on the board
export const STAGE_HINT = {
  new: 'Henüz aranmadı',
  contacted: 'Telefonla bilgi verildi',
  medical_review: 'Rapor ve tahliller doktor incelemesinde',
  offer_sent: 'Muayene tarihi verildi',
  booked: 'Ameliyat tarihi kesinleşti',
  completed: 'Kontroller sürüyor',
  lost: 'Vazgeçti / ulaşılamadı',
};
