import { countryOptions, COUNTRY_CODES } from '@/lib/i18n';
import es from './es/home';
// Homepage copy, structured section by section (DE / TR / EN)
const de = {
  eyebrow: { treatments: 'Behandlungen', about: 'Über Esviora', why: 'Warum wir', journey: 'Ablauf', quality: 'Qualität', services: 'Kontaktwege' },
  treat: { h: 'Unsere Behandlungsbereiche', s: 'Jede Behandlung wird von einem namentlich genannten Facharzt geplant und in einem unserer Partnerkrankenhäuser durchgeführt.', more: 'Mehr erfahren', all: 'Kostenlose Bewertung anfragen' },
  facts: [['3 Sprachen', 'Betreuung auf Deutsch, Türkisch und Englisch'], ['1 Ansprechperson', 'Vom ersten Kontakt bis zur Nachsorge'], ['Schriftliches Angebot', 'Festpreis ohne versteckte Kosten'], ['Nachsorge', 'Video-Kontrollen nach Ihrer Rückkehr']],
  freeList: ['Bewertung Ihrer Fotos und Befunde durch einen Facharzt', 'Persönlicher Behandlungsplan', 'Schriftliches Festpreis-Angebot – unverbindlich'],
  heroEyebrow: 'Antalya, Türkei',
  heroTrust: [['hospital', 'Partner-', 'krankenhäuser'], ['user', 'Persönliche', 'Ansprechperson'], ['hotel', 'Unterkunft', 'und Transfers']],
  reviews: { word: 'Bewertungen', read: 'Bewertungen lesen' },
  testi: { eyebrow: 'Erfahrungen', h: 'Was unsere Patientinnen und Patienten sagen', s: 'Echte Bewertungen von Menschen, die wir in Antalya begleitet haben.', note: 'Bewertungen von Google und Trustpilot im Originalwortlaut, teilweise gekürzt. Individuelle Erfahrungen – jeder Behandlungsverlauf ist anders.', video: 'Patientenvideo', videos: 'Videos unserer Patientinnen und Patienten' },
  nav: { treatments: 'Behandlungen', other: 'Weitere Behandlungen', about: 'Über uns', journey: 'Ablauf', quality: 'Qualität', contact: 'Kontakt', ask: 'Arzt fragen' },
  h1: { pre: 'Wir planen Ihre Behandlung in Antalya', em: 'mit Sorgfalt', post: 'und begleiten Sie bei jedem Schritt.' },
  heroSub: 'Als Esviora Health Travel organisieren wir Ihre Behandlung in unseren Partnerkrankenhäusern in Antalya. Unterkunft, Transfers und eine feste Ansprechperson, die Sie während des gesamten Aufenthalts auf Deutsch betreut, sind inklusive.',
  howDone: (x) => `${x}: So läuft es ab`,
  form: {
    title: 'Kostenlose ärztliche Bewertung',
    sub: 'Wir melden uns persönlich bei Ihnen – in Ihrer Sprache.',
    name: 'Vor- und Nachname',
    email: 'E-Mail (optional)',
    phone: 'Telefon / WhatsApp',
    country: 'Land, in dem Sie leben',
    otherCountry: 'Anderes Land', countrySearch: 'Land suchen',
    treatment: 'Behandlung wählen',
    countryShort: 'Wohnsitzland', namePh: 'Ihr vollständiger Name', countryPh: 'Bitte wählen', treatPh: 'Bitte wählen',
    treatmentShort: 'Behandlung',
    consent: 'Ich habe die Datenschutzhinweise gelesen und willige in die Verarbeitung meiner Gesundheitsdaten zur Bearbeitung meiner Anfrage ein (Art. 9 DSGVO).',
    marketing: 'Ich möchte Informationen und Angebote von Esviora per E-Mail, SMS oder WhatsApp erhalten (optional).',
    send: 'Absenden',
    more: 'Ausführliche Anfrage mit Fotos',
  },
  about: {
    h: 'Ihr Partner für Behandlungen in Antalya',
    p: 'Wir verbinden Patientinnen und Patienten aus Europa mit erfahrenen, namentlich genannten Fachärzten in unseren Partnerkrankenhäusern in Antalya. Von der ersten Frage bis zur Nachsorge zu Hause haben Sie eine feste Ansprechperson – und alle Leistungen schriftlich.',
    links: [['Über Esviora', 'Wer wir sind und wie wir arbeiten'], ['Ihre Reise', 'In fünf Schritten bis zur Nachsorge'], ['Qualität', 'Lizenzen und Partnerkrankenhäuser']],
    video: 'Vorstellungsvideo',
  },
  why: {
    h: 'Warum Esviora?',
    p: 'Eine Behandlung im Ausland braucht Vertrauen. Darauf ist unsere Arbeit aufgebaut.',
    items: [
      ['Partnerkrankenhäuser', 'Behandlung in unseren Partnerkrankenhäusern in Antalya durch namentlich genannte Fachärzte.'],
      ['Eine Ansprechperson in Ihrer Sprache', 'Vom ersten Kontakt bis nach Ihrer Rückkehr – auf Deutsch, Türkisch oder Englisch.'],
      ['Alles aus einer Hand', 'Krankenhaus, Hotel, Transfers und Nachsorge – mit schriftlichem Festpreis-Angebot.'],
    ],
  },
  whyJ: { tag: 'Antalya', a: 'Warum', b: 'Esviora?', ja: 'Ihre', jb: 'Reise', stats: [['Kostenlos', 'Ärztliche Vorab-Bewertung'], ['All-inclusive', 'Krankenhaus · Hotel · Transfer'], ['Lizenziert', 'Vermittler für Gesundheitstourismus']] },
  journeyH: 'Ihre Reise',
  journeyS: 'Vom ersten Kontakt bis zur Nachsorge – in fünf Schritten.',
  journeyBtn: 'Jetzt starten',
  journey: [
    ['Kostenlose Beratung', 'Sie senden Fotos und Befunde – ein Facharzt bewertet Ihre Unterlagen.', 'Kostenlos'],
    ['Persönlicher Plan', 'Behandlungsplan und schriftliches Festpreis-Angebot ohne versteckte Kosten.', 'Festpreis'],
    ['Ankunft & Transfer', 'Abholung am Flughafen, Hotel und eine feste Ansprechperson vor Ort.', 'Rundum betreut'],
    ['Behandlung', 'Ihr namentlich genannter Facharzt in einem unserer Partnerkrankenhäuser.', 'Facharzt'],
    ['Nachsorge', 'Kontrollen per Video und Erreichbarkeit nach Ihrer Rückkehr.', 'Nach der Rückkehr'],
  ],
  statsH: 'Esviora in Zahlen',
  free: {
    h: 'Kostenlose Vorab-Bewertung',
    p: 'Senden Sie uns Fotos und Ihre Fragen. Ein Facharzt prüft Ihre Unterlagen und wir erstellen Ihren persönlichen Plan – kostenlos und unverbindlich.',
    online: 'Online-Beratung starten',
    call: 'Anrufen',
    photo: 'Foto der Ärztin / des Arztes',
  },
  quality: {
    h: 'Qualität und Sicherheit',
    p: 'Esviora arbeitet mit Partnerkrankenhäusern in Antalya und organisiert Ihre Behandlung mit einer Lizenz für Gesundheitstourismus.',
    certs: [['Lizenz für Gesundheitstourismus', 'Türkisches Gesundheitsministerium'], ['TÜRSAB', 'Verband der türkischen Reisebüros'], ['Health Türkiye', 'Offizielles Portal für Gesundheitstourismus']],
  },
  banner: { h: 'Kostenlose ärztliche Beratung', p: 'Gemeinsam finden wir die passende Lösung für Sie.', btn: 'Jetzt Termin anfragen' },
  services: [
    ['Fotos senden', 'Senden Sie uns Fotos – wir sagen Ihnen, welche Behandlung für Sie infrage kommt.', 'Mehr erfahren'],
    ['Arzt fragen', 'Stellen Sie Ihre Fragen direkt an unser Ärzteteam – kostenlos und vertraulich.', 'Mehr erfahren'],
    ['Per WhatsApp', 'Schreiben Sie uns – wir antworten persönlich und in Ihrer Sprache.', 'WhatsApp öffnen'],
  ],
  contact: { kicker: 'Kontakt', h1: 'Machen wir den ersten', h2: 'Schritt zusammen.' },
  side: { ask: 'Arzt fragen', contact: 'Kontakt', call: 'Anrufen' },
  footer: { social: 'Folgen Sie uns', call: 'Jetzt anrufen', mail: 'E-Mail senden', links: 'Esviora', treatments: 'Behandlungen', legal: 'Rechtliches', legalLinks: ['Impressum', 'Datenschutz', 'Cookie-Richtlinie'] },
};

const tr = {
  eyebrow: { treatments: 'Tedaviler', about: 'Esviora hakkında', why: 'Neden biz', journey: 'Süreç', quality: 'Kalite', services: 'Bize ulaşın' },
  treat: { h: 'Tedavi alanlarımız', s: 'Her tedavi adı belli bir uzman hekim tarafından planlanır ve anlaşmalı hastanelerimizden birinde yapılır.', more: 'Detaylı bilgi', all: 'Ücretsiz değerlendirme isteyin' },
  facts: [['3 dil', 'Türkçe, Almanca ve İngilizce danışmanlık'], ['1 danışman', 'İlk mesajdan takibe kadar aynı kişi'], ['Yazılı teklif', 'Sabit fiyat, gizli maliyet yok'], ['Takip', 'Döndükten sonra görüntülü kontroller']],
  freeList: ['Fotoğraf ve raporlarınızın uzman hekimce değerlendirilmesi', 'Size özel tedavi planı', 'Yazılı sabit fiyat teklifi – bağlayıcı değil'],
  heroEyebrow: 'Antalya, Türkiye',
  heroTrust: [['hospital', 'Anlaşmalı', 'hastaneler'], ['user', 'Kişisel', 'danışman'], ['hotel', 'Konaklama', 've transfer']],
  reviews: { word: 'yorum', read: 'Yorumları okuyun' },
  testi: { eyebrow: 'Hasta yorumları', h: 'Hastalarımız ne diyor?', s: "Antalya'da yanlarında olduğumuz hastalarımızın gerçek yorumları.", note: "Yorumlar Google ve Trustpilot'tan, yazıldığı dilde alınmış, bazıları kısaltılmıştır. Kişisel deneyimlerdir; her tedavi süreci farklıdır.", video: 'Hasta videosu', videos: 'Hastalarımızdan videolar' },
  nav: { treatments: 'Tedaviler', other: 'Diğer tedaviler', about: 'Hakkımızda', journey: 'Süreç', quality: 'Kalite', contact: 'İletişim', ask: 'Doktora sor' },
  h1: { pre: "Antalya'daki tedavinizi", em: 'güvenle planlıyor,', post: 'her adımda yanınızda oluyoruz.' },
  heroSub: "Esviora Health Travel olarak tedavinizi Antalya'daki anlaşmalı hastanelerimizde organize ediyoruz. Konaklama, transfer ve süreç boyunca sizinle kendi dilinizde ilgilenen bir danışman bu hizmete dahildir.",
  howDone: (x) => `${x} nasıl yapılır?`,
  form: {
    title: 'Ücretsiz doktor değerlendirmesi',
    sub: 'Size kendi dilinizde, bizzat dönüş yapalım.',
    name: 'Ad Soyad',
    email: 'E-posta (isteğe bağlı)',
    phone: 'Telefon / WhatsApp',
    country: 'Yaşadığınız ülke',
    otherCountry: 'Diğer ülke', countrySearch: 'Ülke ara',
    treatment: 'Tedavi seçiniz',
    countryShort: 'Yaşadığınız ülke', namePh: 'Adınız ve soyadınız', countryPh: 'Ülke seçin', treatPh: 'Tedavi seçin',
    treatmentShort: 'Tedavi',
    consent: "KVKK kapsamındaki Aydınlatma Metni'ni okudum; sağlık verilerimin talebimin işlenmesi amacıyla işlenmesine açık rıza veriyorum.",
    marketing: "Esviora'nın bilgilendirme ve kampanya amaçlı ticari elektronik ileti (e-posta, SMS, WhatsApp) göndermesini kabul ediyorum (isteğe bağlı).",
    send: 'Gönder',
    more: 'Fotoğraflı detaylı başvuru',
  },
  about: {
    h: "Antalya'da uzman hekimlerle sağlık yolculuğu",
    p: "Avrupa'dan gelen hastaları, Antalya'daki anlaşmalı hastanelerimizde görev yapan, adı belli ve deneyimli uzman hekimlerle buluşturuyoruz. İlk sorunuzdan evdeki takibe kadar sabit bir danışmanınız olur ve tüm hizmetler yazılı olarak verilir.",
    links: [['Esviora hakkında', 'Kimiz, nasıl çalışıyoruz'], ['Yolculuğunuz', 'Beş adımda takibe kadar'], ['Kalite', 'Belgeler ve anlaşmalı hastaneler']],
    video: 'Tanıtım videosu',
  },
  why: {
    h: 'Neden Esviora?',
    p: 'Yurt dışında tedavi güven ister. Çalışma şeklimizi bunun üzerine kurduk.',
    items: [
      ['Anlaşmalı hastaneler', "Tedaviler, Antalya'daki anlaşmalı hastanelerimizde adı belli uzman hekimlerce yapılır."],
      ['Kendi dilinizde tek danışman', 'İlk mesajdan dönüşünüze kadar Türkçe, Almanca veya İngilizce konuşan sabit bir danışman.'],
      ['Uçtan uca organizasyon', 'Hastane, otel, transfer ve takip tek elden; yazılı sabit fiyatlı teklif.'],
    ],
  },
  whyJ: { tag: 'Antalya', a: 'Neden', b: 'Esviora?', ja: 'Tedavi', jb: 'yolculuğunuz', stats: [['Ücretsiz', 'Doktor ön değerlendirmesi'], ['Her şey dahil', 'Hastane · otel · transfer'], ['Yetki belgeli', 'Sağlık turizmi aracı kuruluşu']] },
  journeyH: 'Yolculuğunuz',
  journeyS: 'İlk mesajdan takibe kadar beş adımda.',
  journeyBtn: 'Hemen başlayın',
  journey: [
    ['Ücretsiz danışmanlık', 'Fotoğraf ve raporlarınızı gönderin, uzman doktor değerlendirsin.', 'Ücretsiz'],
    ['Kişiye özel plan', 'Tedavi planı ve gizli maliyeti olmayan yazılı sabit fiyat teklifi.', 'Sabit fiyat'],
    ['Karşılama ve transfer', 'Havalimanında karşılama, otel ve yanınızda sabit bir danışman.', 'Uçtan uca'],
    ['Tedavi', 'Adı belli uzman doktorunuz, anlaşmalı hastanemizde.', 'Uzman hekim'],
    ['Takip', 'Görüntülü kontroller ve döndükten sonra da ulaşılabilirlik.', 'Dönüş sonrası'],
  ],
  statsH: 'Rakamlarla Esviora',
  free: {
    h: 'Ücretsiz ön değerlendirme',
    p: 'Fotoğraflarınızı ve sorularınızı gönderin. Uzman doktor belgelerinizi incelesin, size özel planı ücretsiz ve bağlayıcı olmadan hazırlayalım.',
    online: 'Online danışmanlık başlat',
    call: 'Ara',
    photo: 'Doktor fotoğrafı',
  },
  quality: {
    h: 'Sağlıkta kalite ve güven',
    p: "Esviora Antalya'daki anlaşmalı hastanelerle çalışır ve tedavinizi sağlık turizmi yetki belgesiyle organize eder.",
    certs: [['Sağlık Turizmi Yetki Belgesi', 'T.C. Sağlık Bakanlığı'], ['TÜRSAB', 'Türkiye Seyahat Acentaları Birliği'], ['Health Türkiye', 'Resmi sağlık turizmi platformu']],
  },
  banner: { h: 'Ücretsiz doktor danışmanlığı', p: 'Size en uygun çözümü birlikte bulalım.', btn: 'Hemen randevu iste' },
  services: [
    ['Bize fotoğraf gönderin', 'Fotoğraflarınızı gönderin, size uygun tedaviyi birlikte belirleyelim.', 'Detaylı bilgi'],
    ['Doktora sorun', 'Sorularınızı doğrudan doktor ekibimize iletin – ücretsiz ve gizli.', 'Detaylı bilgi'],
    ["WhatsApp'tan yazın", 'Bize yazın, kendi dilinizde birebir yanıt verelim.', "WhatsApp'ı aç"],
  ],
  contact: { kicker: 'İletişim', h1: 'İlk adımı', h2: 'birlikte atalım.' },
  side: { ask: 'Doktora sor', contact: 'Bize ulaşın', call: 'Hemen ara' },
  footer: { social: 'Sosyal medya hesaplarımız', call: 'Hemen ara', mail: 'E-posta gönder', links: 'Esviora', treatments: 'Tedaviler', legal: 'Yasal', legalLinks: ['KVKK', 'Gizlilik', 'Çerez politikası'] },
};

const en = {
  eyebrow: { treatments: 'Treatments', about: 'About Esviora', why: 'Why us', journey: 'How it works', quality: 'Quality', services: 'Get in touch' },
  treat: { h: 'Our treatment areas', s: 'Every treatment is planned by a named specialist and performed at one of our partner hospitals.', more: 'Learn more', all: 'Request a free review' },
  facts: [['3 languages', 'Support in English, German and Turkish'], ['1 coordinator', 'From first contact to aftercare'], ['Written quote', 'Fixed price, no hidden costs'], ['Aftercare', 'Video check-ups after you return']],
  freeList: ['Review of your photos and reports by a specialist', 'A personal treatment plan', 'A written fixed-price quote – non-binding'],
  heroEyebrow: 'Antalya, Türkiye',
  heroTrust: [['hospital', 'Partner', 'hospitals'], ['user', 'Personal', 'coordinator'], ['hotel', 'Accommodation', '& transfers']],
  reviews: { word: 'reviews', read: 'Read reviews' },
  testi: { eyebrow: 'Patient reviews', h: 'What our patients say', s: 'Real reviews from people we have looked after in Antalya.', note: 'Reviews from Google and Trustpilot in their original language, some shortened. Individual experiences – every treatment is different.', video: 'Patient video', videos: 'Videos from our patients' },
  nav: { treatments: 'Treatments', other: 'Other treatments', about: 'About us', journey: 'How it works', quality: 'Quality', contact: 'Contact', ask: 'Ask a doctor' },
  h1: { pre: 'We plan your treatment in Antalya', em: 'with care', post: 'and stay by your side at every step.' },
  heroSub: 'At Esviora Health Travel, we organise your treatment at our partner hospitals in Antalya. Accommodation, transfers and a dedicated coordinator who looks after you in your language throughout are all included.',
  howDone: (x) => `${x}: how it works`,
  form: {
    title: 'Free medical review',
    sub: 'We will get back to you personally – in your language.',
    name: 'Full name',
    email: 'Email (optional)',
    phone: 'Phone / WhatsApp',
    country: 'Country of residence',
    otherCountry: 'Other country', countrySearch: 'Search country',
    treatment: 'Choose a treatment',
    countryShort: 'Country of residence', namePh: 'Your full name', countryPh: 'Select country', treatPh: 'Select treatment',
    treatmentShort: 'Treatment',
    consent: 'I have read the privacy notice and consent to my health data being processed to handle my enquiry (GDPR Art. 9).',
    marketing: 'I would like to receive information and offers from Esviora by email, SMS or WhatsApp (optional).',
    send: 'Send',
    more: 'Detailed enquiry with photos',
  },
  about: {
    h: 'Your partner for treatment in Antalya',
    p: 'We connect patients from across Europe with experienced, named specialists at our partner hospitals in Antalya. From your first question to aftercare at home you have one dedicated coordinator – and every service in writing.',
    links: [['About Esviora', 'Who we are and how we work'], ['Your journey', 'Five steps through to aftercare'], ['Quality', 'Licences and partner hospitals']],
    video: 'Introduction video',
  },
  why: {
    h: 'Why Esviora?',
    p: 'Treatment abroad takes trust. That is what our work is built on.',
    items: [
      ['Partner hospitals', 'Treatment at our partner hospitals in Antalya by named specialists.'],
      ['One coordinator in your language', 'From your first message until after you return – in English, German or Turkish.'],
      ['Everything in one place', 'Hospital, hotel, transfers and aftercare – with a written fixed-price quote.'],
    ],
  },
  whyJ: { tag: 'Antalya', a: 'Why', b: 'Esviora?', ja: 'Your', jb: 'journey', stats: [['Free', 'Initial medical review'], ['All-inclusive', 'Hospital · hotel · transfer'], ['Licensed', 'Health tourism facilitator']] },
  journeyH: 'Your journey',
  journeyS: 'From the first message to aftercare – in five steps.',
  journeyBtn: 'Get started',
  journey: [
    ['Free consultation', 'Send photos and reports – a specialist reviews your file.', 'Free'],
    ['Personal plan', 'Treatment plan and a written fixed-price quote with no hidden costs.', 'Fixed price'],
    ['Arrival & transfer', 'Airport pick-up, hotel and one dedicated coordinator on site.', 'End to end'],
    ['Treatment', 'Your named specialist at one of our partner hospitals.', 'Specialist'],
    ['Aftercare', 'Video check-ups and support after you return home.', 'After you return'],
  ],
  statsH: 'Esviora in numbers',
  free: {
    h: 'Free initial assessment',
    p: 'Send us photos and your questions. A specialist reviews your documents and we prepare your personal plan – free and non-binding.',
    online: 'Start online consultation',
    call: 'Call',
    photo: 'Doctor photo',
  },
  quality: {
    h: 'Quality and safety',
    p: 'Esviora works with partner hospitals in Antalya and organises your treatment under a health tourism licence.',
    certs: [['Health tourism licence', 'Turkish Ministry of Health'], ['TÜRSAB', 'Association of Turkish Travel Agencies'], ['Health Türkiye', 'Official health tourism portal']],
  },
  banner: { h: 'Free doctor consultation', p: 'Together we find the right solution for you.', btn: 'Request an appointment' },
  services: [
    ['Send us photos', 'Send us photos – we will tell you which treatment fits you.', 'Learn more'],
    ['Ask a doctor', 'Put your questions directly to our medical team – free and confidential.', 'Learn more'],
    ['WhatsApp us', 'Message us – we reply personally, in your language.', 'Open WhatsApp'],
  ],
  contact: { kicker: 'Contact', h1: "Let's take the first", h2: 'step together.' },
  side: { ask: 'Ask a doctor', contact: 'Contact us', call: 'Call now' },
  footer: { social: 'Follow us', call: 'Call now', mail: 'Send email', links: 'Esviora', treatments: 'Treatments', legal: 'Legal', legalLinks: ['Imprint', 'Privacy', 'Cookie policy'] },
};

const HOME = { de, tr, en, es };

export function getHome(locale) {
  return HOME[locale] || HOME.de;
}

// Main menu treatment groups (keys = CATEGORY_KEYS in lib/i18n)
export const MENU_MAIN = ['plastic', 'hair', 'bariatric', 'dental'];
export const MENU_OTHER = ['face', 'eye'];

// Countries offered in the "country of residence" select
// Most common markets first, then all of Europe + USA + Russia (alphabetical by display name)
export const RESIDENCE_TOP = ['DE', 'AT', 'CH', 'NL', 'GB', 'TR'];
export const RESIDENCE = ['AL', 'AD', 'AM', 'AT', 'AZ', 'BY', 'BE', 'BA', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'GE', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'XK', 'LV', 'LI', 'LT', 'LU', 'MT', 'MD', 'MC', 'ME', 'NL', 'MK', 'NO', 'PL', 'PT', 'RO', 'RU', 'SM', 'RS', 'SK', 'SI', 'ES', 'SE', 'CH', 'TR', 'UA', 'GB', 'VA', 'US'];

// Localised slugs for the content pages (Rememore-style IA)
export const PAGE_SLUGS = {
  about: { de: 'ueber-uns', tr: 'hakkimizda', en: 'about-us', es: 'sobre-nosotros' },
  contact: { de: 'kontakt', tr: 'iletisim', en: 'contact', es: 'contacto' },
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
