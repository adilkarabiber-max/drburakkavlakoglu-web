// Prof. Dr. Burak Kavlakoğlu's own YouTube channel (@bkavlakoglu). Surgery (operating room) videos excluded.
// kind: media = TV / conference / information, patient = patient stories. short = vertical (Shorts).
import { tx, withExtra } from '@/lib/tx';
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
];

// Patient videos: off for now (add ids here to show them in the reviews section).
export const PATIENT_VIDEOS = [];

export const VIDEO_TEXT = {
  tr: { eyebrow: 'Videolar', h: 'Videolar', s: 'Röportajlar, konferanslar ve bilgilendirici videolar.', channel: 'YouTube kanalı', play: 'Videoyu oynat', prev: 'Önceki videolar', next: 'Sonraki videolar', patients: 'Hasta videoları' },
  en: { eyebrow: 'Videos', h: 'Videos', s: 'Interviews, conferences and informative videos.', channel: 'YouTube channel', play: 'Play video', prev: 'Previous videos', next: 'Next videos', patients: 'Patient videos' },
  de: { eyebrow: 'Videos', h: 'Videos', s: 'Interviews, Konferenzen und informative Videos.', channel: 'YouTube-Kanal', play: 'Video abspielen', prev: 'Vorherige Videos', next: 'Weitere Videos', patients: 'Patientenvideos' },
};

withExtra(VIDEO_TEXT);
MEDIA_VIDEOS.forEach((v) => withExtra(v.t));
