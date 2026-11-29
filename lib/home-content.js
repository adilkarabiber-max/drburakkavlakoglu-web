import { countryOptions, COUNTRY_CODES } from '@/lib/i18n';
// Homepage and shared page copy (TR / EN / DE) for Prof. Dr. Burak Kavlakoğlu.
// Facts about the doctor come from the old site (biography); no invented figures.

const tr = {
  eyebrow: { treatments: 'Tedaviler', about: 'Hakkında', why: 'Prof. Dr. Burak Kavlakoğlu', journey: 'Süreç', quality: 'Üyelikler', services: 'İletişim' },
  treat: { h: 'Tedavi alanları', s: 'Obezite ve metabolik cerrahi ile mide ve pankreas kanseri cerrahisi. Hangi yöntemin size uygun olduğuna muayene ve tetkiklerden sonra birlikte karar verilir.', more: 'Detaylar', all: 'Danışmanlık formu' },
  facts: [
    ['1991', 'Ankara Üniversitesi Tıp Fakültesi'],
    ['1996', 'Genel cerrahi uzmanlığı'],
    ['Profesör', '2012’de doçent, ardından profesör'],
  ],
  freeList: ['Sorularınız hekime iletilir', 'Size dönüş yapılır ve randevu planlanır', 'Bilgileriniz gizli tutulur'],
  heroTrust: [['doctor', 'Genel cerrahi', 'profesörü'], ['stetho', 'Obezite ve', 'metabolik cerrahi'], ['hospital', 'Onkolojik', 'cerrahi']],
  reviews: { word: 'değerlendirme', read: 'Yorumları oku' },
  testi: { eyebrow: 'Hasta yorumları', h: 'Hastalarımızın yorumları', s: 'Google ve Trustpilot’ta paylaşılan gerçek yorumlar.', note: 'Yorumlar Google ve Trustpilot’tan, orijinal haliyle ve kısmen kısaltılarak alınmıştır. Her hastanın süreci farklıdır.', video: 'Hasta videosu', videos: 'Hasta videoları' },
  nav: { treatments: 'Tedaviler', other: 'Diğer tedaviler', about: 'Biyografi', journey: 'Süreç', quality: 'Üyelikler', contact: 'İletişim', ask: 'Danışmanlık formu', faq: 'Sık sorulan sorular' },
  h1: { pre: 'Prof. Dr. Burak Kavlakoğlu', em: 'Obezite, Metabolik ve Onkolojik Cerrahi', post: '' },
  heroSub: 'Genel cerrahi profesörü. Obezite ve tip 2 diyabetin cerrahi tedavisi ile mide ve pankreas kanseri ameliyatlarında İstanbul’da hastalarına hizmet veriyor.',
  form: {
    title: 'Randevu ve bilgi talebi',
    sub: 'Bilgilerinizi bırakın, ekibimiz sizi arasın.',
    name: 'Ad Soyad',
    email: 'E-posta (isteğe bağlı)',
    phone: 'Telefon / WhatsApp',
    country: 'Yaşadığınız ülke',
    otherCountry: 'Diğer ülke', countrySearch: 'Ülke ara',
    treatment: 'Konu seçin',
    countryShort: 'Ülke', namePh: 'Adınız ve soyadınız', countryPh: 'Seçin', treatPh: 'Seçin',
    treatmentShort: 'Konu',
    consent: 'Aydınlatma metnini okudum; sağlık verilerimin talebimin değerlendirilmesi amacıyla işlenmesine açık rıza veriyorum.',
    marketing: 'Bilgilendirme mesajları almak istiyorum (isteğe bağlı).',
    send: 'Gönder',
    more: 'Ayrıntılı form ve rapor gönderimi',
  },
  about: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: '1968 yılında doğan Prof. Dr. Burak Kavlakoğlu, 1991 yılında Ankara Üniversitesi Tıp Fakültesi’nden mezun oldu. 1996 yılında Kartal Dr. Lütfi Kırdar Eğitim ve Araştırma Hastanesi’nde genel cerrahi ihtisasını tamamladı; 2012 yılında doçent, ardından profesör oldu. Özellikle morbid obezite cerrahisi başta olmak üzere ileri laparoskopik ve onkolojik cerrahiyle ilgilenmektedir.',
    quote: 'Obezite, hayat tarzı değişiklikleri ile tedavi edilemediği durumlarda cerrahi ile tedavi edilebilen bir hastalıktır. Obezite cerrahisi, hayat kalitesini artıran ve yaşam süresine olumlu etkisi olan bir tedavi yöntemidir.',
    links: [['Biyografi', 'Eğitim, kariyer ve üyelikler']],
    video: 'Tanıtım videosu',
  },
  why: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: 'Obezite, metabolik ve onkolojik cerrahide uzun yıllara dayanan deneyim.',
    items: [
      ['İleri laparoskopik cerrahi', 'Obezite ve metabolik cerrahi, fıtık, reflü ve kolorektal cerrahide kapalı (laparoskopik) yöntemler.'],
      ['Onkolojik cerrahi', 'Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları kanserlerinde cerrahi tedavi.'],
      ['Akademik deneyim', 'Onkoloji eğitim ve araştırma hastanesinde başasistanlık ve eğitim sorumluluğu dahil uzun yıllar akademik görev.'],
    ],
  },
  whyJ: { tag: '', a: '', b: '', ja: '', jb: '', stats: [] },
  journeyH: 'Süreç nasıl işler?',
  journeyS: 'İlk görüşmeden ameliyat sonrası takibe kadar.',
  journeyBtn: 'Danışmanlık formu',
  journey: [
    ['Danışmanlık', 'Formu doldurun veya bize WhatsApp’tan yazın; varsa raporlarınızı iletin.'],
    ['Muayene', 'Muayene ve tetkiklerle durumunuz değerlendirilir, size uygun seçenekler konuşulur.'],
    ['Ameliyat öncesi hazırlık', 'Gerekli tahliller, anestezi değerlendirmesi ve beslenme hazırlığı yapılır.'],
    ['Ameliyat', 'Ameliyat hastanede, mümkün olduğunda kapalı (laparoskopik) yöntemle yapılır.'],
    ['Takip', 'Kontroller, beslenme ve vitamin takibi; uzun vadeli sonuç için düzenli izlem.'],
  ],
  statsH: 'Rakamlarla',
  free: {
    h: 'Randevu ve bilgi talebi',
    p: 'Sorularınızı yazın veya raporlarınızı iletin; ekibimiz sizi arayarak randevu ve sonraki adımlar hakkında bilgi versin.',
    online: 'Danışmanlık formu',
    call: 'Ara',
    photo: 'Prof. Dr. Burak Kavlakoğlu',
  },
  quality: {
    h: 'Bilimsel ve mesleki üyelikler',
    p: 'Prof. Dr. Burak Kavlakoğlu’nun üyesi olduğu kuruluşlar.',
    certs: [
      ['Türk Cerrahi Derneği', 'Mesleki dernek'],
      ['Türk Obezite Cerrahisi Derneği', 'Mesleki dernek'],
      ['Bariatrik ve Metabolik Cerrahi Derneği', 'Mesleki dernek'],
      ['Türk Hepato Pankreato Bilier Cerrahi Derneği', 'Mesleki dernek'],
      ['European Society for Surgical Research', 'Bilimsel dernek'],
      ['İstanbul Tabip Odası', 'Meslek kuruluşu'],
    ],
  },
  banner: { h: 'Randevu ve bilgi talebi', p: 'Sorularınızı iletin, size dönüş yapalım.', btn: 'Danışmanlık formu' },
  services: [
    ['Rapor gönderin', 'Tetkik ve raporlarınızı iletin; değerlendirme için sizinle iletişime geçelim.', 'Forma git'],
    ['Soru sorun', 'Aklınızdaki soruları formla iletin; ekibimiz size dönüş yapsın.', 'Forma git'],
    ['WhatsApp', 'Bize WhatsApp’tan yazın.', 'WhatsApp’ı aç'],
  ],
  contact: { kicker: 'İletişim', h1: 'Bize', h2: 'ulaşın' },
  side: { ask: 'Randevu', contact: 'İletişim', call: 'Ara' },
  footer: { social: 'Sosyal medya', call: 'Ara', mail: 'E-posta gönder', links: 'Kurumsal', treatments: 'Tedaviler', legal: 'Yasal', legalLinks: [] },
};

const en = {
  eyebrow: { treatments: 'Treatments', about: 'About', why: 'Prof. Dr. Burak Kavlakoğlu', journey: 'Process', quality: 'Memberships', services: 'Contact' },
  treat: { h: 'Areas of treatment', s: 'Obesity and metabolic surgery, and surgery for stomach and pancreatic cancer. Which approach suits you is decided together after examination and tests.', more: 'Details', all: 'Consultation form' },
  facts: [
    ['1991', 'Ankara University Faculty of Medicine'],
    ['1996', 'Board certification in general surgery'],
    ['Professor', 'Associate professor in 2012, then professor'],
  ],
  freeList: ['Your questions are passed to the doctor', 'We call you back and plan an appointment', 'Your details stay confidential'],
  heroTrust: [['doctor', 'Professor of', 'general surgery'], ['stetho', 'Obesity and', 'metabolic surgery'], ['hospital', 'Surgical', 'oncology']],
  reviews: { word: 'reviews', read: 'Read reviews' },
  testi: { eyebrow: 'Patient reviews', h: 'What our patients say', s: 'Real reviews shared on Google and Trustpilot.', note: 'Reviews from Google and Trustpilot, in their original wording and partly shortened. Every patient’s course is different.', video: 'Patient video', videos: 'Patient videos' },
  nav: { treatments: 'Treatments', other: 'Other treatments', about: 'Biography', journey: 'Process', quality: 'Memberships', contact: 'Contact', ask: 'Consultation form', faq: 'FAQ' },
  h1: { pre: 'Prof. Dr. Burak Kavlakoğlu', em: 'Obesity, Metabolic and Cancer Surgery', post: '' },
  heroSub: 'Professor of general surgery in Istanbul, treating obesity and type 2 diabetes surgically and operating on stomach and pancreatic cancer.',
  form: {
    title: 'Appointment & information',
    sub: 'Send the form and we will call you.',
    name: 'Full name',
    email: 'Email (optional)',
    phone: 'Phone / WhatsApp',
    country: 'Country you live in',
    otherCountry: 'Other country', countrySearch: 'Search country',
    treatment: 'Choose a topic',
    countryShort: 'Country', namePh: 'Your full name', countryPh: 'Choose', treatPh: 'Choose',
    treatmentShort: 'Topic',
    consent: 'I have read the privacy notice and consent to my health data being processed to handle my enquiry.',
    marketing: 'I would like to receive information messages (optional).',
    send: 'Send',
    more: 'Detailed form and report upload',
  },
  about: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: 'Born in 1968, Prof. Dr. Burak Kavlakoğlu graduated from Ankara University Faculty of Medicine in 1991. He completed his general surgery residency at Kartal Dr. Lütfi Kırdar Training and Research Hospital in 1996, became an associate professor in 2012 and then a professor. His main interests are morbid obesity surgery and advanced laparoscopic and oncological surgery.',
    quote: 'Obesity is a disease that can be treated with surgery when lifestyle changes are not enough. Obesity surgery improves quality of life and has a positive effect on life expectancy.',
    links: [['Biography', 'Education, career and memberships']],
    video: 'Introduction video',
  },
  why: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: 'Many years of experience in obesity, metabolic and oncological surgery.',
    items: [
      ['Advanced laparoscopic surgery', 'Keyhole (laparoscopic) techniques in obesity and metabolic surgery, hernia, reflux and colorectal surgery.'],
      ['Surgical oncology', 'Surgery for cancers of the oesophagus, stomach, colon, liver, pancreas and bile ducts.'],
      ['Academic background', 'Many years in academic posts, including chief resident and training lead at an oncology training and research hospital.'],
    ],
  },
  whyJ: { tag: '', a: '', b: '', ja: '', jb: '', stats: [] },
  journeyH: 'How does it work?',
  journeyS: 'From the first conversation to follow-up after surgery.',
  journeyBtn: 'Consultation form',
  journey: [
    ['Consultation', 'Fill in the form or message us on WhatsApp; send any reports you have.'],
    ['Examination', 'Your situation is assessed with an examination and tests, and suitable options are discussed.'],
    ['Preparation', 'Blood tests, anaesthetic assessment and nutritional preparation.'],
    ['Surgery', 'Surgery in hospital, using keyhole (laparoscopic) techniques where possible.'],
    ['Follow-up', 'Check-ups, nutrition and vitamin monitoring; regular follow-up for lasting results.'],
  ],
  statsH: 'In numbers',
  free: {
    h: 'Appointment & information',
    p: 'Send your questions or reports; our team will call you about an appointment and the next steps.',
    online: 'Consultation form',
    call: 'Call',
    photo: 'Prof. Dr. Burak Kavlakoğlu',
  },
  quality: {
    h: 'Scientific and professional memberships',
    p: 'Organisations Prof. Dr. Burak Kavlakoğlu is a member of.',
    certs: [
      ['Turkish Surgical Association', 'Professional association'],
      ['Turkish Society for Obesity Surgery', 'Professional association'],
      ['Bariatric and Metabolic Surgery Society', 'Professional association'],
      ['Turkish Hepato-Pancreato-Biliary Surgery Association', 'Professional association'],
      ['European Society for Surgical Research', 'Scientific society'],
      ['Istanbul Medical Chamber', 'Professional body'],
    ],
  },
  banner: { h: 'Appointment & information', p: 'Send your questions and we will get back to you.', btn: 'Consultation form' },
  services: [
    ['Send reports', 'Send your test results and reports; we will contact you about an assessment.', 'Go to form'],
    ['Ask a question', 'Send your questions with the form; our team will get back to you.', 'Go to form'],
    ['WhatsApp', 'Message us on WhatsApp.', 'Open WhatsApp'],
  ],
  contact: { kicker: 'Contact', h1: 'Get in', h2: 'touch' },
  side: { ask: 'Appointment', contact: 'Contact', call: 'Call' },
  footer: { social: 'Social media', call: 'Call', mail: 'Send email', links: 'About', treatments: 'Treatments', legal: 'Legal', legalLinks: [] },
};

const de = {
  eyebrow: { treatments: 'Behandlungen', about: 'Über', why: 'Prof. Dr. Burak Kavlakoğlu', journey: 'Ablauf', quality: 'Mitgliedschaften', services: 'Kontakt' },
  treat: { h: 'Behandlungsbereiche', s: 'Adipositas- und metabolische Chirurgie sowie Chirurgie bei Magen- und Bauchspeicheldrüsenkrebs. Welches Verfahren passt, wird nach Untersuchung und Befunden gemeinsam entschieden.', more: 'Details', all: 'Beratungsformular' },
  facts: [
    ['1991', 'Medizinische Fakultät der Universität Ankara'],
    ['1996', 'Facharzt für Allgemeinchirurgie'],
    ['Professor', '2012 außerordentlicher Professor, danach Professor'],
  ],
  freeList: ['Ihre Fragen gehen an den Arzt', 'Wir rufen zurück und planen einen Termin', 'Ihre Angaben bleiben vertraulich'],
  heroTrust: [['doctor', 'Professor für', 'Allgemeinchirurgie'], ['stetho', 'Adipositas- und', 'metabolische Chirurgie'], ['hospital', 'Onkologische', 'Chirurgie']],
  reviews: { word: 'Bewertungen', read: 'Bewertungen lesen' },
  testi: { eyebrow: 'Patientenstimmen', h: 'Was unsere Patienten sagen', s: 'Echte Bewertungen auf Google und Trustpilot.', note: 'Bewertungen von Google und Trustpilot im Originalwortlaut, teilweise gekürzt. Jeder Verlauf ist anders.', video: 'Patientenvideo', videos: 'Patientenvideos' },
  nav: { treatments: 'Behandlungen', other: 'Weitere Behandlungen', about: 'Biografie', journey: 'Ablauf', quality: 'Mitgliedschaften', contact: 'Kontakt', ask: 'Beratungsformular', faq: 'Häufige Fragen' },
  h1: { pre: 'Prof. Dr. Burak Kavlakoğlu', em: 'Adipositas-, metabolische und onkologische Chirurgie', post: '' },
  heroSub: 'Professor für Allgemeinchirurgie in Istanbul – chirurgische Behandlung von Adipositas und Typ-2-Diabetes sowie Operationen bei Magen- und Bauchspeicheldrüsenkrebs.',
  form: {
    title: 'Termin & Information',
    sub: 'Formular senden – wir rufen Sie an.',
    name: 'Vor- und Nachname',
    email: 'E-Mail (optional)',
    phone: 'Telefon / WhatsApp',
    country: 'Land, in dem Sie leben',
    otherCountry: 'Anderes Land', countrySearch: 'Land suchen',
    treatment: 'Thema wählen',
    countryShort: 'Land', namePh: 'Ihr vollständiger Name', countryPh: 'Bitte wählen', treatPh: 'Bitte wählen',
    treatmentShort: 'Thema',
    consent: 'Ich habe die Datenschutzhinweise gelesen und willige in die Verarbeitung meiner Gesundheitsdaten zur Bearbeitung meiner Anfrage ein (Art. 9 DSGVO).',
    marketing: 'Ich möchte Informationen erhalten (optional).',
    send: 'Absenden',
    more: 'Ausführliches Formular und Befunde senden',
  },
  about: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: 'Prof. Dr. Burak Kavlakoğlu, Jahrgang 1968, schloss 1991 sein Medizinstudium an der Universität Ankara ab. 1996 beendete er seine Facharztausbildung in Allgemeinchirurgie am Kartal Dr. Lütfi Kırdar Lehr- und Forschungskrankenhaus; 2012 wurde er außerordentlicher Professor, danach Professor. Seine Schwerpunkte sind die Chirurgie der krankhaften Adipositas sowie fortgeschrittene laparoskopische und onkologische Chirurgie.',
    quote: 'Adipositas ist eine Krankheit, die chirurgisch behandelt werden kann, wenn Änderungen des Lebensstils nicht ausreichen. Die Adipositaschirurgie verbessert die Lebensqualität und wirkt sich positiv auf die Lebenserwartung aus.',
    links: [['Biografie', 'Ausbildung, Laufbahn und Mitgliedschaften']],
    video: 'Vorstellungsvideo',
  },
  why: {
    h: 'Prof. Dr. Burak Kavlakoğlu',
    p: 'Langjährige Erfahrung in Adipositas-, metabolischer und onkologischer Chirurgie.',
    items: [
      ['Fortgeschrittene Laparoskopie', 'Minimalinvasive (laparoskopische) Verfahren in der Adipositas- und metabolischen Chirurgie, bei Hernien, Reflux und im Darm.'],
      ['Onkologische Chirurgie', 'Operationen bei Krebs der Speiseröhre, des Magens, des Dickdarms, der Leber, der Bauchspeicheldrüse und der Gallenwege.'],
      ['Akademischer Werdegang', 'Langjährige akademische Tätigkeit, u. a. als Oberarzt und Ausbildungsverantwortlicher an einem onkologischen Lehrkrankenhaus.'],
    ],
  },
  whyJ: { tag: '', a: '', b: '', ja: '', jb: '', stats: [] },
  journeyH: 'Wie läuft es ab?',
  journeyS: 'Vom ersten Gespräch bis zur Nachsorge nach der Operation.',
  journeyBtn: 'Beratungsformular',
  journey: [
    ['Beratung', 'Füllen Sie das Formular aus oder schreiben Sie uns per WhatsApp; senden Sie vorhandene Befunde.'],
    ['Untersuchung', 'Ihre Situation wird mit Untersuchung und Befunden beurteilt, passende Optionen werden besprochen.'],
    ['Vorbereitung', 'Blutuntersuchungen, Narkosegespräch und Vorbereitung der Ernährung.'],
    ['Operation', 'Operation im Krankenhaus, wenn möglich minimalinvasiv (laparoskopisch).'],
    ['Nachsorge', 'Kontrollen, Ernährungs- und Vitaminüberwachung; regelmäßige Nachsorge für ein dauerhaftes Ergebnis.'],
  ],
  statsH: 'In Zahlen',
  free: {
    h: 'Termin & Information',
    p: 'Senden Sie Ihre Fragen oder Befunde; unser Team ruft Sie an und bespricht Termin und nächste Schritte.',
    online: 'Beratungsformular',
    call: 'Anrufen',
    photo: 'Prof. Dr. Burak Kavlakoğlu',
  },
  quality: {
    h: 'Wissenschaftliche und berufliche Mitgliedschaften',
    p: 'Organisationen, in denen Prof. Dr. Burak Kavlakoğlu Mitglied ist.',
    certs: [
      ['Türkische Gesellschaft für Chirurgie', 'Fachgesellschaft'],
      ['Türkische Gesellschaft für Adipositaschirurgie', 'Fachgesellschaft'],
      ['Gesellschaft für Bariatrische und Metabolische Chirurgie', 'Fachgesellschaft'],
      ['Türkische Gesellschaft für HPB-Chirurgie', 'Fachgesellschaft'],
      ['European Society for Surgical Research', 'Wissenschaftliche Gesellschaft'],
      ['Ärztekammer Istanbul', 'Berufskammer'],
    ],
  },
  banner: { h: 'Termin & Information', p: 'Senden Sie Ihre Fragen – wir melden uns.', btn: 'Beratungsformular' },
  services: [
    ['Befunde senden', 'Senden Sie Untersuchungsergebnisse und Befunde; wir melden uns zur Beurteilung.', 'Zum Formular'],
    ['Frage stellen', 'Senden Sie Ihre Fragen über das Formular; unser Team meldet sich.', 'Zum Formular'],
    ['WhatsApp', 'Schreiben Sie uns per WhatsApp.', 'WhatsApp öffnen'],
  ],
  contact: { kicker: 'Kontakt', h1: 'Nehmen Sie', h2: 'Kontakt auf' },
  side: { ask: 'Termin', contact: 'Kontakt', call: 'Anrufen' },
  footer: { social: 'Soziale Medien', call: 'Anrufen', mail: 'E-Mail senden', links: 'Über uns', treatments: 'Behandlungen', legal: 'Rechtliches', legalLinks: [] },
};

const HOME = { tr, en, de };

export function getHome(locale) {
  return HOME[locale] || HOME.tr;
}

// Contact details shown when nothing has been entered in Admin → Ayarlar
export const DEFAULT_ADDRESS = 'Vital Fulya Plaza, Teşvikiye Mh., Şişli / İstanbul';

// Localised slugs for the content pages
export const PAGE_SLUGS = {
  about: { tr: 'biyografi', en: 'biography', de: 'biografie' },
  contact: { tr: 'iletisim', en: 'contact', de: 'kontakt' },
  faq: { tr: 'sikca-sorulan-sorular', en: 'faq', de: 'haeufige-fragen' },
};

export function pageHref(locale, key) {
  return `/${locale}/${PAGE_SLUGS[key][locale]}`;
}

export function pageKeyFromSlug(locale, slug) {
  return Object.keys(PAGE_SLUGS).find((k) => PAGE_SLUGS[k][locale] === slug) || null;
}

// Country-of-residence options as [code, localised name]
export function residenceOptions(locale) {
  // All known countries; the forms show only those enabled in Admin → Ayarlar
  return countryOptions(locale, COUNTRY_CODES);
}
