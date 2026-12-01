// Biography of Prof. Dr. Burak Kavlakoğlu (source: CV, December 2026).
import { tx, withExtra } from '@/lib/tx';
const JOBS = [
  { tr: 'İstanbul Central Hospital – Genel Cerrahi, Obezite ve Metabolik Cerrahi, Cerrahi Onkoloji', en: 'Istanbul Central Hospital – General Surgery, Obesity and Metabolic Surgery, Surgical Oncology', de: 'Istanbul Central Hospital – Allgemeinchirurgie, Adipositas- und metabolische Chirurgie, Onkologische Chirurgie', when: '2026 –' },
  { tr: 'İstanbul Atlas Üniversitesi Hastanesi – Genel Cerrahi, Obezite ve Metabolik Cerrahi, Cerrahi Onkoloji', en: 'Istanbul Atlas University Hospital – General Surgery, Obesity and Metabolic Surgery, Surgical Oncology', de: 'Istanbul Atlas University Hospital – Allgemeinchirurgie, Adipositas- und metabolische Chirurgie, Onkologische Chirurgie', when: '2025 – 2026' },
  { tr: 'Memorial Bahçelievler Hastanesi – Genel Cerrahi, Obezite ve Metabolik Cerrahi, Cerrahi Onkoloji', en: 'Memorial Bahçelievler Hospital – General Surgery, Obesity and Metabolic Surgery, Surgical Oncology', de: 'Memorial Bahçelievler Hospital – Allgemeinchirurgie, Adipositas- und metabolische Chirurgie, Onkologische Chirurgie', when: '2025 – 2026' },
  { tr: 'Acıbadem Taksim Hastanesi – Genel Cerrahi, Obezite ve Metabolik Cerrahi', en: 'Acıbadem Taksim Hospital – General Surgery, Obesity and Metabolic Surgery', de: 'Acıbadem Taksim Hospital – Allgemeinchirurgie, Adipositas- und metabolische Chirurgie', when: '2024 – 2025' },
  { tr: 'Bahçeşehir International University Batum, Tıp Fakültesi – Tıp Bilimleri Direktörü', en: 'Bahçeşehir International University Batumi, School of Medicine – Director of Medical Sciences', de: 'Bahçeşehir International University Batumi, Medizinische Fakultät – Direktor der medizinischen Wissenschaften', when: '2020 – 2026' },
  { tr: 'İstanbul Sağlık ve Teknoloji Üniversitesi Tıp Fakültesi – Genel Cerrahi', en: 'Istanbul Health and Technology University School of Medicine – General Surgery', de: 'Istanbul Health and Technology University, Medizinische Fakultät – Allgemeinchirurgie', when: '2020 – 2025', dtr: 'Obezite ve metabolik cerrahi; cerrahi onkoloji (yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları), tiroid-paratiroid-adrenal ve fıtık cerrahisi; ileri laparoskopik cerrahi.' },
  { tr: 'Fulya Vital Plaza – Muayenehane, İstanbul', en: 'Fulya Vital Plaza – Private clinic, Istanbul', de: 'Fulya Vital Plaza – Privatpraxis, Istanbul', when: '2019 – 2024' },
  { tr: 'Medicine Hastanesi, İstanbul Atlas Üniversitesi Tıp Fakültesi – Genel Cerrahi', en: 'Medicine Hospital, Istanbul Atlas University School of Medicine – General Surgery', de: 'Medicine Hospital, Istanbul Atlas University, Medizinische Fakultät – Allgemeinchirurgie', when: '2018 – 2019' },
  { tr: 'Kolan International Hospital, İstanbul – Genel Cerrahi', en: 'Kolan International Hospital, Istanbul – General Surgery', de: 'Kolan International Hospital, Istanbul – Allgemeinchirurgie', when: '2017 – 2018', dtr: 'Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları cerrahisi; ileri laparoskopik cerrahi; özellikle hepatopankreatobiliyer ve kolorektal kanserlerde cerrahi onkoloji.' },
  { tr: 'Kudret International Hospital – Genel Cerrahi Bölüm Direktörü', en: 'Kudret International Hospital – Director of General Surgery', de: 'Kudret International Hospital – Leiter der Allgemeinchirurgie', when: '2014 – 2017', dtr: 'İleri laparoskopik cerrahi; obezite ve metabolik cerrahi, kolorektal cerrahi, Heller miyotomi; hepatopankreatobiliyer, tiroid-paratiroid-adrenal ve fıtık cerrahisi.' },
  { tr: 'Veni Vidi Hastanesi – Genel Cerrahi', en: 'Veni Vidi Hospital – General Surgery', de: 'Veni Vidi Hospital – Allgemeinchirurgie', when: '2013 – 2014' },
  { tr: 'Koru Hastanesi – Genel Cerrahi', en: 'Koru Hospital – General Surgery', de: 'Koru Hospital – Allgemeinchirurgie', when: '2012 – 2013', dtr: 'Hepatopankreatobiliyer ve kolorektal cerrahi, total mezorektal eksizyon, komplet mezokolik eksizyon, tiroid kanseri; bariatrik prosedürler ve ileri laparoskopik cerrahi.' },
  { tr: 'Elazığ Eğitim ve Araştırma Hastanesi – Genel Cerrahi Bölüm Direktörü', en: 'Elazığ Training and Research Hospital – Director of General Surgery', de: 'Lehr- und Forschungskrankenhaus Elazığ – Leiter der Allgemeinchirurgie', when: '2011 – 2012', dtr: 'İleri laparoskopik cerrahi; yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları, tiroid-paratiroid-adrenal ve fıtık cerrahisi.' },
  { tr: 'Dr. Abdurrahman Yurtaslan Ankara Onkoloji Eğitim ve Araştırma Hastanesi – Genel Cerrahi Uzmanı', en: 'Dr. Abdurrahman Yurtaslan Ankara Oncology Training and Research Hospital – General Surgeon', de: 'Dr. Abdurrahman Yurtaslan Onkologisches Lehr- und Forschungskrankenhaus Ankara – Facharzt für Allgemeinchirurgie', when: '2006 – 2011', dtr: 'Cerrahi onkoloji: Ivor Lewis özofajektomi, sağ hepatik lobektomi, mide kanserinde D2–D3 diseksiyon ve total gastrektomi, total mezorektal eksizyon, Whipple prosedürü, subtotal pankreatektomi, modifiye radikal mastektomi, total tiroidektomi; ileri laparoskopik cerrahi.' },
  { tr: 'Ankara Meslek Hastalıkları Hastanesi – Genel Cerrahi Uzmanı ve Başhekim', en: 'Ankara Occupational Diseases Hospital – General Surgeon and Head Physician', de: 'Krankenhaus für Berufskrankheiten Ankara – Facharzt für Allgemeinchirurgie und Chefarzt', when: '2002 – 2006', dtr: 'Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları cerrahisi; laparoskopik kolesistektomi, fıtık onarımı, fundoplikasyon, Heller miyotomi.' },
  { tr: 'Çankırı Hastanesi – Genel Cerrahi Uzmanı', en: 'Çankırı Hospital – General Surgeon', de: 'Krankenhaus Çankırı – Facharzt für Allgemeinchirurgie', when: '2000 – 2002' },
  { tr: 'İstanbul Ümraniye Hastanesi – Genel Cerrahi Uzmanı', en: 'Istanbul Ümraniye Hospital – General Surgeon', de: 'Krankenhaus Ümraniye, Istanbul – Facharzt für Allgemeinchirurgie', when: '1997 – 1999' },
  { tr: 'İstanbul Marmara Hastanesi – Genel Cerrahi Uzmanı', en: 'Istanbul Marmara Hospital – General Surgeon', de: 'Marmara Hospital, Istanbul – Facharzt für Allgemeinchirurgie', when: '1996 – 1997' },
  { tr: 'Genel cerrahi ihtisası, İstanbul Dr. Lütfi Kırdar Kartal Eğitim ve Araştırma Hastanesi', en: 'General surgery residency, Istanbul Dr. Lütfi Kırdar Kartal Training and Research Hospital', de: 'Facharztausbildung Allgemeinchirurgie, Dr. Lütfi Kırdar Kartal Lehr- und Forschungskrankenhaus Istanbul', when: '1992 – 1996', dtr: 'Acil cerrahi ve travma; üst gastrointestinal sistem, kolorektal, tiroid-paratiroid-adrenal, meme ve anorektal bölge cerrahisi; laparoskopik ve endoskopik işlemler. Uzmanlık tezi: Peptik ülser perforasyonlarında cerrahi tedavi yöntemlerinin karşılaştırılması (1996).' },
  { tr: 'Pratisyen hekim, Bolu Mudurnu Topallar Sağlık Ocağı', en: 'General practitioner, Topallar Health Centre, Mudurnu, Bolu', de: 'Allgemeinarzt, Gesundheitszentrum Topallar, Mudurnu, Bolu', when: '1991 – 1992' },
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
    admin: ['Bahçeşehir International University Batum Tıp Fakültesi, Tıp Bilimleri Direktörü (2020–2026)', 'Kudret International Hospital, Genel Cerrahi Bölüm Direktörü (2014–2017)', 'Elazığ Eğitim ve Araştırma Hastanesi, Genel Cerrahi Bölüm Direktörü (2011–2012)', 'Ankara Meslek Hastalıkları Hastanesi, Başhekim (2002–2006)'],
    titlesH: 'Akademik unvanlar ve üyelikler',
    titles: ['Profesör (2020)', 'Doçent (2012)', 'Türk Cerrahi Derneği Yeterlik Belgesi (2012)', 'IFSO – Uluslararası Obezite ve Metabolik Hastalıklar Cerrahisi Federasyonu üyesi (2019–2024)', 'Türkiye Obezite Cerrahisi Derneği üyesi (2024)', 'Yabancı dil: İngilizce (ileri düzey)', 'Türkiye Obezite Cerrahisi Derneği sertifikası (2017)'],
    actsH: "Akademik ve mesleki etkinlikler",
    acts: ["International Bariatric Club (IBC) – Oxford Üniversitesi Dünya Kongresi: oturum başkanı, konuşmacı ve düzenleme kurulu üyesi (2022, 2023, 2024, 2025, 2026)", "IBC Türkiye Summit: International Bariatric Club kongresinin Türkiye ayağının düzenleyicisi – Memorial Bahçelievler Hastanesi (2025) ve İstanbul Atlas Üniversitesi (2026)", "Avrupa Cerrahi Araştırma Derneği (ESSR) kongreleri ve ulusal cerrahi kongrelerinde düzenli katılımcı ve konuşmacı", "Obezite ve metabolik cerrahi eğitim programlarında eğitmen", "Total mezorektal eksizyon kursları, Ankara Üniversitesi (2006–2008)"],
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
    admin: ['Director of Medical Sciences, Bahçeşehir International University Batumi School of Medicine (2020–2026)', 'Director of General Surgery, Kudret International Hospital (2014–2017)', 'Director of General Surgery, Elazığ Training and Research Hospital (2011–2012)', 'Head Physician, Ankara Occupational Diseases Hospital (2002–2006)'],
    titlesH: 'Academic titles and memberships',
    titles: ['Professor (2020)', 'Associate Professor (2012)', 'Turkish Board of Surgery certificate (2012)', 'Member of IFSO – International Federation for the Surgery of Obesity and Metabolic Disorders (2019–2024)', 'Member of the Turkish Obesity Surgery Society (2024)', 'Languages: English (fluent)', 'Turkish Obesity Surgery Society certificate (2017)'],
    actsH: "Academic and professional activities",
    acts: ["International Bariatric Club (IBC) – University of Oxford World Congress: session chair, speaker and organising committee member (2022, 2023, 2024, 2025, 2026)", "IBC Türkiye Summit: organiser of the Turkey edition of the International Bariatric Club congress – Memorial Bahçelievler Hospital (2025) and İstanbul Atlas University (2026)", "Regular participant and presenter at European Society for Surgical Research (ESSR) congresses and national surgical congresses", "Faculty member in bariatric and metabolic surgery training programmes", "Total mesorectal excision courses, Ankara University (2006–2008)"],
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
    admin: ['Direktor der medizinischen Wissenschaften, Bahçeşehir International University Batumi (2020–2026)', 'Leiter der Allgemeinchirurgie, Kudret International Hospital (2014–2017)', 'Leiter der Allgemeinchirurgie, Lehr- und Forschungskrankenhaus Elazığ (2011–2012)', 'Chefarzt, Krankenhaus für Berufskrankheiten Ankara (2002–2006)'],
    titlesH: 'Akademische Titel und Mitgliedschaften',
    titles: ['Professor (2020)', 'Außerordentlicher Professor (2012)', 'Facharztprüfung des türkischen Chirurgenverbandes (2012)', 'Mitglied der IFSO – International Federation for the Surgery of Obesity and Metabolic Disorders (2019–2024)', 'Mitglied der Türkischen Gesellschaft für Adipositaschirurgie (2024)', 'Sprachen: Englisch (fließend)', 'Zertifikat der Türkischen Gesellschaft für Adipositaschirurgie (2017)'],
    actsH: "Akademische und berufliche Aktivitäten",
    acts: ["International Bariatric Club (IBC) – Weltkongress der University of Oxford: Vorsitzender von Sitzungen, Referent und Mitglied des Organisationskomitees (2022, 2023, 2024, 2025, 2026)", "IBC Türkiye Summit: Organisator der türkischen Ausgabe des International-Bariatric-Club-Kongresses – Memorial Bahçelievler Hospital (2025) und İstanbul Atlas Universität (2026)", "Regelmäßiger Teilnehmer und Referent bei Kongressen der European Society for Surgical Research (ESSR) und nationalen Chirurgiekongressen", "Dozent in Ausbildungsprogrammen für bariatrische und metabolische Chirurgie", "Kurse zur totalen mesorektalen Exzision, Universität Ankara (2006–2008)"],
  },
};

withExtra(TEXT);
JOBS.forEach((j) => withExtra(j));

export function getBio(locale) {
  const t = TEXT[locale] || TEXT.tr;
  return { ...t, jobs: JOBS.map((j) => ({ title: j[locale] || j.tr, when: j.when, detail: locale === 'tr' ? j.dtr : '' })) };
}
