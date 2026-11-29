// Biography of Prof. Dr. Burak Kavlakoğlu (source: old site /about-2/). Must be confirmed by the doctor.
const JOBS = [
  { tr: 'İstanbul Sağlık ve Teknoloji Üniversitesi Tıp Fakültesi, Genel Cerrahi ve Cerrahi Bilimler Bölüm Başkanı', en: 'Istanbul Health and Technology University Faculty of Medicine, Head of General Surgery and Surgical Sciences', de: 'Istanbul Health and Technology University, Medizinische Fakultät, Leiter der Abteilung Allgemeinchirurgie und chirurgische Wissenschaften', when: '2020 –' },
  { tr: 'Bahçeşehir International University, Batum', en: 'Bahçeşehir International University, Batumi', de: 'Bahçeşehir International University, Batumi', when: '2020 –' },
  { tr: 'Doçent Doktor, Kolan International Hospital, İstanbul', en: 'Associate Professor, Kolan International Hospital, Istanbul', de: 'Außerordentlicher Professor, Kolan International Hospital, Istanbul', when: '2017 – 2018' },
  { tr: 'Doçent Doktor, Kudret International Hospital, Ankara', en: 'Associate Professor, Kudret International Hospital, Ankara', de: 'Außerordentlicher Professor, Kudret International Hospital, Ankara', when: '2014 – 2017' },
  { tr: 'Doçent Doktor ve Başhekim, Koru Hastanesi, Ankara', en: 'Associate Professor and Medical Director, Koru Hospital, Ankara', de: 'Außerordentlicher Professor und Ärztlicher Direktor, Koru Hospital, Ankara', when: '2012 – 2014' },
  { tr: 'Klinik Şefi, Eğitim Sorumlusu, Sağlık Bakanlığı Elazığ Eğitim ve Araştırma Hastanesi', en: 'Head of Clinic and Training Lead, Ministry of Health Elazığ Training and Research Hospital', de: 'Klinikleiter und Ausbildungsverantwortlicher, Lehr- und Forschungskrankenhaus Elazığ', when: '2011 – 2012' },
  { tr: 'Başasistan, Dr. Abdurrahman Yurtaslan Ankara Onkoloji Eğitim ve Araştırma Hastanesi Genel Cerrahi Kliniği', en: 'Chief Resident, Dr. Abdurrahman Yurtaslan Ankara Oncology Training and Research Hospital, General Surgery', de: 'Oberassistent, Dr. Abdurrahman Yurtaslan Onkologisches Lehr- und Forschungskrankenhaus Ankara, Allgemeinchirurgie', when: '2006 – 2011' },
  { tr: 'Başhekim Yardımcısı, Genel Cerrahi Kliniği Direktörü, Ankara Meslek Hastalıkları Hastanesi', en: 'Deputy Medical Director, Head of General Surgery, Ankara Occupational Diseases Hospital', de: 'Stellvertretender Ärztlicher Direktor, Leiter der Allgemeinchirurgie, Krankenhaus für Berufskrankheiten Ankara', when: '2002 – 2006' },
  { tr: 'Genel cerrahi ihtisası, İstanbul Dr. Lütfi Kırdar Kartal Eğitim ve Araştırma Hastanesi', en: 'General surgery residency, Istanbul Dr. Lütfi Kırdar Kartal Training and Research Hospital', de: 'Facharztausbildung Allgemeinchirurgie, Dr. Lütfi Kırdar Kartal Lehr- und Forschungskrankenhaus Istanbul', when: '1992 – 1996' },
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
    adminH: 'Leitungsfunktionen',
    admin: ['Stellvertretender Ärztlicher Direktor, Krankenhaus für Berufskrankheiten Ankara (2002–2006)', 'Verwaltungs- und Ausbildungsverantwortlicher, Allgemeinchirurgie, Lehrkrankenhaus Elazığ (2011–2012)'],
  },
};

export function getBio(locale) {
  const t = TEXT[locale] || TEXT.tr;
  return { ...t, jobs: JOBS.map((j) => ({ title: j[locale] || j.tr, when: j.when })) };
}
