// Biography of Prof. Dr. Burak Kavlakoğlu (source: old site /about-2/). Must be confirmed by the doctor.
import { tx, withExtra } from '@/lib/tx';
const JOBS = [
  { tr: 'İstanbul Sağlık ve Teknoloji Üniversitesi Tıp Fakültesi, Genel Cerrahi ve Cerrahi Bilimler Bölüm Başkanı', en: 'Istanbul Health and Technology University Faculty of Medicine, Head of General Surgery and Surgical Sciences', de: 'Istanbul Health and Technology University, Medizinische Fakultät, Leiter der Abteilung Allgemeinchirurgie und chirurgische Wissenschaften', when: '2020 –', dtr: 'Obezite ve metabolik cerrahi; cerrahi onkoloji (yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları), tiroid-paratiroid-adrenal ve fıtık cerrahisi; ileri laparoskopik cerrahi.' },
  { tr: 'Bahçeşehir International University, Batum', en: 'Bahçeşehir International University, Batumi', de: 'Bahçeşehir International University, Batumi', when: '2020 –', dtr: 'Mayıs 2020’den bu yana.' },
  { tr: 'Doçent Doktor, Kolan International Hospital, İstanbul', en: 'Associate Professor, Kolan International Hospital, Istanbul', de: 'Außerordentlicher Professor, Kolan International Hospital, Istanbul', when: 'Nis 2017 – Nis 2018', dtr: 'Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları cerrahisi; ileri laparoskopik cerrahi; özellikle hepatopankreatobiliyer ve kolorektal kanserlerde cerrahi onkoloji.' },
  { tr: 'Doçent Doktor, Kudret International Hospital, Ankara', en: 'Associate Professor, Kudret International Hospital, Ankara', de: 'Außerordentlicher Professor, Kudret International Hospital, Ankara', when: 'Mar 2014 – Nis 2017', dtr: 'İleri laparoskopik cerrahi; obezite ve metabolik cerrahi, kolorektal cerrahi, Heller miyotomi; hepatopankreatobiliyer, tiroid-paratiroid-adrenal ve fıtık cerrahisi.' },
  { tr: 'Doçent Doktor ve Başhekim, Koru Hastanesi, Ankara', en: 'Associate Professor and Medical Director, Koru Hospital, Ankara', de: 'Außerordentlicher Professor und Ärztlicher Direktor, Koru Hospital, Ankara', when: 'Ara 2012 – Şub 2014', dtr: 'Hepatopankreatobiliyer ve kolorektal cerrahi, total mezorektal eksizyon, komplet mezokolik eksizyon, tiroid kanseri; bariatrik prosedürler ve ileri laparoskopik cerrahi.' },
  { tr: 'Klinik Şefi, Eğitim Sorumlusu, Sağlık Bakanlığı Elazığ Eğitim ve Araştırma Hastanesi', en: 'Head of Clinic and Training Lead, Ministry of Health Elazığ Training and Research Hospital', de: 'Klinikleiter und Ausbildungsverantwortlicher, Lehr- und Forschungskrankenhaus Elazığ', when: 'Ağu 2011 – Ara 2012', dtr: 'İleri laparoskopik cerrahi; yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları, tiroid-paratiroid-adrenal ve fıtık cerrahisi.' },
  { tr: 'Başasistan, Dr. Abdurrahman Yurtaslan Ankara Onkoloji Eğitim ve Araştırma Hastanesi Genel Cerrahi Kliniği', en: 'Chief Resident, Dr. Abdurrahman Yurtaslan Ankara Oncology Training and Research Hospital, General Surgery', de: 'Oberassistent, Dr. Abdurrahman Yurtaslan Onkologisches Lehr- und Forschungskrankenhaus Ankara, Allgemeinchirurgie', when: 'Oca 2006 – Ağu 2011', dtr: 'Cerrahi onkoloji: Ivor Lewis özofajektomi, sağ hepatik lobektomi, mide kanserinde D2–D3 diseksiyon ve total gastrektomi, total mezorektal eksizyon, Whipple prosedürü, subtotal pankreatektomi, modifiye radikal mastektomi, total tiroidektomi; ileri laparoskopik cerrahi.' },
  { tr: 'Başhekim Yardımcısı, Genel Cerrahi Kliniği Direktörü, Ankara Meslek Hastalıkları Hastanesi', en: 'Deputy Medical Director, Head of General Surgery, Ankara Occupational Diseases Hospital', de: 'Stellvertretender Ärztlicher Direktor, Leiter der Allgemeinchirurgie, Krankenhaus für Berufskrankheiten Ankara', when: 'Oca 2002 – Eki 2006', dtr: 'Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları cerrahisi; laparoskopik kolesistektomi, fıtık onarımı, fundoplikasyon, Heller miyotomi.' },
  { tr: 'Genel cerrahi ihtisası, İstanbul Dr. Lütfi Kırdar Kartal Eğitim ve Araştırma Hastanesi', en: 'General surgery residency, Istanbul Dr. Lütfi Kırdar Kartal Training and Research Hospital', de: 'Facharztausbildung Allgemeinchirurgie, Dr. Lütfi Kırdar Kartal Lehr- und Forschungskrankenhaus Istanbul', when: 'Haz 1992 – Eyl 1996', dtr: 'Acil cerrahi ve travma; üst gastrointestinal sistem, kolorektal, tiroid-paratiroid-adrenal, meme ve anorektal bölge cerrahisi; laparoskopik ve endoskopik işlemler.' },
  { tr: 'Ankara Üniversitesi Tıp Fakültesi', en: 'Ankara University Faculty of Medicine', de: 'Medizinische Fakultät der Universität Ankara', when: '1991' },
];

const TEXT = {
  tr: {
    eyebrow: 'Biyografi',
    h: 'Prof. Dr. Burak Kavlakoğlu',
    role: 'Genel Cerrahi · Obezite ve Metabolik Cerrahi · Onkolojik Cerrahi',
    areasH: 'İlgi alanları',
    areas: [
      'Obezite ve metabolik cerrahi',
      'Cerrahi onkoloji: yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları cerrahisi; kolorektal cerrahi; tiroid, paratiroid ve böbreküstü bezi cerrahisi; fıtık cerrahisi',
      'Ivor Lewis ve transhiatal özofajektomi, karaciğer tümörlerinde hepatik lobektomiler, mide kanserinde D2–D3 lenf diseksiyonu ile total-subtotal gastrektomi, rektum tümörlerinde total mezorektal eksizyon, kolon tümörlerinde komplet mezokolik eksizyon, pankreas tümörlerinde Whipple prosedürü, subtotal-total pankreatektomi, modifiye radikal mastektomi, total tiroidektomi, boyun diseksiyonu',
      'İleri laparoskopik cerrahi: bariatrik prosedürler, karın duvarı ve kasık fıtıkları, fundoplikasyon ile hiatal ve diyafragmatik herni onarımı, laparoskopik apendektomi, kolorektal cerrahi, akalazyada Heller miyotomi',
    ],
    careerH: 'Eğitim ve kariyer',
    pubH: 'Yayınlar ve bildiriler',
    pubS: 'Uluslararası ve ulusal hakemli dergilerde yayımlanan makaleler ile bilimsel toplantılarda sunulan bildiriler.',
    adminH: 'İdari görevler',
    admin: ['Ankara Meslek Hastalıkları Hastanesi Başhekim Yardımcılığı (2002–2006)', 'Elazığ Eğitim ve Araştırma Hastanesi Genel Cerrahi Kliniği İdari ve Eğitim Sorumlusu (2011–2012)'],
  },
  en: {
    eyebrow: 'Biography',
    h: 'Prof. Dr. Burak Kavlakoğlu',
    role: 'General Surgery · Obesity and Metabolic Surgery · Surgical Oncology',
    areasH: 'Areas of interest',
    areas: [
      'Obesity and metabolic surgery',
      'Surgical oncology: surgery of the oesophagus, stomach, colon, liver, pancreas and bile ducts; colorectal surgery; thyroid, parathyroid and adrenal surgery; hernia surgery',
      'Ivor Lewis and transhiatal oesophagectomy, hepatic lobectomies for liver tumours, total/subtotal gastrectomy with D2–D3 lymph node dissection for stomach cancer, total mesorectal excision for rectal tumours, complete mesocolic excision for colon tumours, Whipple procedure and subtotal/total pancreatectomy for pancreatic tumours, modified radical mastectomy, total thyroidectomy, neck dissection',
      'Advanced laparoscopic surgery: bariatric procedures, ventral and inguinal hernia, fundoplication with hiatal and diaphragmatic hernia repair, laparoscopic appendectomy, colorectal surgery, Heller myotomy for achalasia',
    ],
    careerH: 'Education and career',
    pubH: 'Publications and presentations',
    pubS: 'Articles in international and Turkish peer-reviewed journals and papers presented at scientific meetings.',
    adminH: 'Administrative roles',
    admin: ['Deputy Medical Director, Ankara Occupational Diseases Hospital (2002–2006)', 'Administrative and Training Lead, General Surgery, Elazığ Training and Research Hospital (2011–2012)'],
  },
  de: {
    eyebrow: 'Biografie',
    h: 'Prof. Dr. Burak Kavlakoğlu',
    role: 'Allgemeinchirurgie · Adipositas- und metabolische Chirurgie · Onkologische Chirurgie',
    areasH: 'Schwerpunkte',
    areas: [
      'Adipositas- und metabolische Chirurgie',
      'Onkologische Chirurgie: Speiseröhre, Magen, Dickdarm, Leber, Bauchspeicheldrüse und Gallenwege; kolorektale Chirurgie; Schilddrüse, Nebenschilddrüse und Nebenniere; Hernienchirurgie',
      'Ivor-Lewis- und transhiatale Ösophagektomie, Leberlappenresektionen, totale/subtotale Gastrektomie mit D2–D3-Lymphadenektomie bei Magenkrebs, totale mesorektale Exzision, komplette mesokolische Exzision, Whipple-OP und subtotale/totale Pankreatektomie, modifizierte radikale Mastektomie, totale Thyreoidektomie, Neck Dissection',
      'Fortgeschrittene Laparoskopie: bariatrische Eingriffe, Bauchwand- und Leistenhernien, Fundoplikatio mit Versorgung von Hiatus- und Zwerchfellhernien, laparoskopische Appendektomie, kolorektale Chirurgie, Heller-Myotomie bei Achalasie',
    ],
    careerH: 'Ausbildung und Laufbahn',
    pubH: 'Publikationen und Vorträge',
    pubS: 'Artikel in internationalen und türkischen Fachzeitschriften sowie Beiträge auf wissenschaftlichen Kongressen.',
    adminH: 'Leitungsfunktionen',
    admin: ['Stellvertretender Ärztlicher Direktor, Krankenhaus für Berufskrankheiten Ankara (2002–2006)', 'Verwaltungs- und Ausbildungsverantwortlicher, Allgemeinchirurgie, Lehrkrankenhaus Elazığ (2011–2012)'],
  },
};

withExtra(TEXT);
JOBS.forEach((j) => withExtra(j));

export function getBio(locale) {
  const t = TEXT[locale] || TEXT.tr;
  return { ...t, jobs: JOBS.map((j) => ({ title: j[locale] || j.tr, when: j.when, detail: locale === 'tr' ? j.dtr : '' })) };
}
