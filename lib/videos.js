// Prof. Dr. Burak Kavlakoğlu's own YouTube channel (@bkavlakoglu). Surgery (operating room) videos excluded.
// kind: media = TV / conference / information, patient = patient stories. short = vertical (Shorts).
const T = (tr, en, de) => ({ tr, en, de: de || en });
export const CHANNEL_URL = 'https://www.youtube.com/@bkavlakoglu';

export const MEDIA_VIDEOS = [
  { id: 'aVyXwgNCNjA', t: T('TV8 · Türkiye’nin Doktorları', 'TV8 · Türkiye’s Doctors', 'TV8 · Türkiyes Ärzte') },
  { id: 'bwayeVEypP4', t: T('ATV Avrupa · Obezite ve diyabet cerrahisi', 'ATV Europe · Obesity and diabetes surgery', 'ATV Europa · Adipositas- und Diabetes-Chirurgie') },
  { id: 'cyX8we0J2L4', t: T('CNN Türk · Obezite tedavisinde cerrahi yöntemler', 'CNN Türk · Surgical treatment of obesity', 'CNN Türk · Chirurgische Behandlung der Adipositas') },
  { id: '2isZBgpyOD0', t: T('CNN Türk · Tip 2 diyabetin cerrahi tedavisi', 'CNN Türk · Surgery for type 2 diabetes', 'CNN Türk · Chirurgie bei Typ-2-Diabetes') },
  { id: 'jpArJtCmomM', t: T('Mide balonu ile zayıflama', 'Weight loss with a gastric balloon', 'Abnehmen mit dem Magenballon') },
  { id: '50TzLI-7el8', t: T('Mide balonu nedir?', 'What is a gastric balloon?', 'Was ist ein Magenballon?') },
  { id: 'tHgKcSntUzo', t: T('Kosova ziyareti', 'Visit to Kosovo', 'Besuch im Kosovo') },
  { id: 'RXCCkoQHAj8', t: T('Kosova · Obezite ve metabolik cerrahi konferansı', 'Kosovo · Obesity and metabolic surgery conference', 'Kosovo · Konferenz für Adipositas- und metabolische Chirurgie') },
  { id: '3sjJ9r78568', t: T('Laparoskopik obezite cerrahisi kursu', 'Laparoscopic obesity surgery course', 'Kurs für laparoskopische Adipositaschirurgie') },
  { id: '1FK1PGdvN5g', short: true, t: T('Akademik tören', 'Academic ceremony', 'Akademische Feier') },
  { id: 'gSnR207HYW0', short: true, t: T('Akademik unvan töreni', 'Academic degree ceremony', 'Verleihung des akademischen Titels') },
  { id: 'sh_PRWDHuuo', short: true, t: T('Obeziteyle mücadele', 'Fighting obesity', 'Adipositas bekämpfen') },
  { id: 'inMsyKiN5z8', short: true, t: T('Sağlıklı yaşam', 'Healthy living', 'Gesund leben') },
  { id: '7fCpHxj-2Yg', short: true, t: T('Küçük adımlar, büyük değişim', 'Small steps, big change', 'Kleine Schritte, große Wirkung') },
  { id: '2SesxtyICXw', short: true, t: T('Kilo vermek estetik değil, sağlık meselesi', 'Weight loss is about health, not just looks', 'Abnehmen ist eine Frage der Gesundheit') },
  { id: 'DxHyJCZLaYw', short: true, t: T('Obezite cerrahisi', 'Obesity surgery', 'Adipositaschirurgie') },
];

export const PATIENT_VIDEOS = [
  { id: 'kEVDYZeMAws' }, { id: 'z1T0W0ZLdWM' }, { id: 'QGK-NQM97Eg' }, { id: '2__-ZR9UnJg' }, { id: 'wRAHsQXhKbQ' },
  ...['hn9gflfdXXk', 'QRKiCEmM4lw', 'wMzNTYMAfKU', 'AFRRApndM3Q', '_OaAVGtFkCM', 'TTxbQ9swAMg', 'A9_ADev4yFU', 'D7HqHs_N-0Q', 'qM4bMOBdg8w', 'q0mkmktXBws', 'r5ihsbZa4SU', 'ENcyZBydYRg', 'lU9H0wGimfY'].map((id) => ({ id, short: true })),
];

export const VIDEO_TEXT = {
  tr: { eyebrow: 'Videolar', h: 'Televizyon, konferans ve bilgilendirme', s: 'Prof. Dr. Burak Kavlakoğlu’nun YouTube kanalından.', channel: 'YouTube kanalı', play: 'Videoyu oynat', patients: 'Hasta videoları' },
  en: { eyebrow: 'Videos', h: 'TV, conferences and information', s: 'From Prof. Dr. Burak Kavlakoğlu’s YouTube channel.', channel: 'YouTube channel', play: 'Play video', patients: 'Patient videos' },
  de: { eyebrow: 'Videos', h: 'Fernsehen, Konferenzen und Information', s: 'Aus dem YouTube-Kanal von Prof. Dr. Burak Kavlakoğlu.', channel: 'YouTube-Kanal', play: 'Video abspielen', patients: 'Patientenvideos' },
};
