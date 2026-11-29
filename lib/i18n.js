import es from './es/dict';

export const LOCALES = ['de', 'tr', 'en', 'es'];
export const DEFAULT_LOCALE = 'de';
export const CONSENT_VERSION = '2026-11-v1';

export function isLocale(value) {
  return LOCALES.includes(value);
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/$/, '');
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || '';

export const CATEGORY_KEYS = ['bariatric', 'plastic', 'hair', 'dental', 'eye', 'face'];

const de = {
  langName: 'Deutsch',
  meta: {
    title: 'Esviora Health Travel – Medizinische Behandlung in Antalya',
    description:
      'Adipositas-Chirurgie, Schönheitschirurgie, Haartransplantation und Zahnmedizin in Antalya – mit Hotel, Transfers und persönlicher Betreuung auf Deutsch.',
  },
  nav: { treatments: 'Behandlungen', process: 'Ablauf', safety: 'Sicherheit', faq: 'FAQ', cta: 'Kostenlose Beratung' },
  util: 'Persönliche Beratung auf Deutsch, Türkisch und Englisch',
  hero: {
    eyebrow: 'Medizinische Behandlung in Antalya',
    h1: 'Ihre Behandlung in der Türkei – sicher geplant, persönlich begleitet.',
    sub: 'Adipositas-Chirurgie, Schönheitschirurgie, Haartransplantation und Zahnmedizin in unseren Partnerkrankenhäusern in Antalya. Mit Hotel, Transfers und deutschsprachiger Betreuung vom ersten Gespräch bis zur Nachsorge.',
    cta2: 'Behandlungen ansehen',
    trust: ['Lizenz für Gesundheitstourismus', 'Feste Ansprechperson in Ihrer Sprache', 'Nachsorge nach Ihrer Rückkehr'],
    journeyT: 'Ihre Reise mit Esviora',
    journeyBadge: 'Kostenlos & unverbindlich',
    journey: [['Kostenlose ärztliche Bewertung', 'Fotos und Befunde online senden'], ['Festpreis-Angebot', 'Krankenhaus, Hotel und Transfers inklusive'], ['Behandlung in Antalya', 'Persönliche Begleitung an jedem Tag'], ['Nachsorge zu Hause', 'Videosprechstunden und feste Ansprechperson']],
  },
  certH: 'Geprüft und lizenziert',
  certs: ['Lizenz Gesundheitstourismus', 'TÜRSAB-Mitglied', 'Health Türkiye'],
  treatmentsH: 'Fachbereiche mit erfahrenen Spezialisten',
  treatments: {
    bariatric: { n: 'Adipositas-Chirurgie', d: 'Schlauchmagen, Magenbypass, Revision und Magenballon – mit Ernährungsbegleitung.' },
    plastic: { n: 'Plastische Chirurgie', d: 'Bauchdeckenstraffung, Brust-OP, Fettabsaugung, Straffungen und BBL.' },
    hair: { n: 'Haar & Augenbrauen', d: 'Haartransplantation (FUE/DHI), Augenbrauen- und Barttransplantation.' },
    dental: { n: 'Zahnmedizin', d: 'Implantate, Kronen, Veneers und Komplettsanierungen nach digitaler Planung.' },
    eye: { n: 'Augenlasern', d: 'Sehkorrektur per Laser nach ausführlicher Voruntersuchung.' },
    face: { n: 'Gesicht & Hals', d: 'Nasenkorrektur, Lidstraffung, Gesichts- und Halsstraffung.' },
  },
  pkg: {
    eyebrow: 'All-inclusive',
    h: 'Alles aus einer Hand – zum Festpreis.',
    s: 'Sie konzentrieren sich auf Ihre Genesung. Wir organisieren alles andere: von der Abholung am Flughafen bis zur Nachsorge zu Hause.',
    quoteH: 'Ihr persönliches Festpreis-Angebot',
    quoteS: 'Nach ärztlicher Bewertung Ihrer Unterlagen – kostenlos und unverbindlich.',
    btn: 'Angebot anfordern',
    items: ['Behandlung in einem Partnerkrankenhaus', 'Voruntersuchungen und Labortests', 'Hotel inkl. Frühstück', 'Alle Transfers: Flughafen · Hotel · Krankenhaus', 'Dolmetscherin vor Ort', 'Ernährungs- und Nachsorgeplan', 'Nachbetreuung per Videosprechstunde'],
  },
  cmp: {
    eyebrow: 'Vergleich',
    h: 'Worauf es bei der Wahl wirklich ankommt',
    s: 'Ein niedriger Preis allein sagt wenig. Vergleichen Sie, was enthalten ist – und wer Sie behandelt.',
    col0: 'Leistung', col2: 'Viele Billigangebote', yes: 'Inklusive', often: 'Oft nicht', part: 'Teilweise',
    rows: [
      ['Namentlich genannter Facharzt operiert', 'often'],
      ['Ärztliche Vorab-Bewertung Ihrer Unterlagen', 'often'],
      ['Feste Ansprechperson in Ihrer Sprache', 'often'],
      ['Hotel und alle Transfers', 'part'],
      ['Schriftliches Festpreis-Angebot vor Abreise', 'often'],
      ['Nachsorgeplan und Videosprechstunden', 'often'],
      ['Erreichbar nach Ihrer Rückkehr', 'often'],
    ],
  },
  steps: {
    eyebrow: 'Ablauf', h: 'In fünf Schritten zu Ihrer Behandlung',
    items: [
      ['Anfrage', 'Fotos und Gesundheitsfragebogen bequem online senden.'],
      ['Ärztliche Bewertung', 'Der Facharzt prüft Ihre Unterlagen. Sie erhalten ein Festpreis-Angebot.'],
      ['Planung', 'Wir buchen Termin, Hotel und Transfers für Sie.'],
      ['Behandlung', 'Abholung am Flughafen und Begleitung an jedem Tag.'],
      ['Nachsorge', 'Kontrollen per Video und eine feste Ansprechperson.'],
    ],
  },
  safety: {
    eyebrow: 'Sicherheit', h: 'Begleitet vor, während und nach der Behandlung',
    items: [
      ['Vor der Reise', 'Ärztliche Prüfung', 'Facharzt-Bewertung Ihrer Unterlagen und schriftliche Aufklärung in Ihrer Sprache.'],
      ['Vor Ort', 'Persönliche Begleitung', 'Dolmetscherin bei jedem Termin und eine Notfallnummer rund um die Uhr.'],
      ['Nach der Rückkehr', 'Strukturierte Nachsorge', 'Nachsorgeplan und Videosprechstunden mit Ihrem Behandlungsteam.'],
      ['Transparenz', 'Klare Regelungen', 'Alle Leistungen und Bedingungen erhalten Sie vor der Buchung schriftlich.'],
    ],
  },
  faq: {
    h: 'Häufige Fragen', s: 'Ihre Frage ist nicht dabei? Unser Team antwortet Ihnen persönlich.',
    items: [
      ['Wie lange muss ich in der Türkei bleiben?', 'Das hängt vom Eingriff ab. Die genaue Aufenthaltsdauer nennen wir Ihnen nach der ärztlichen Bewertung – sie ist im Festpreis berücksichtigt.'],
      ['Ist die Beratung wirklich kostenlos?', 'Ja. Erstgespräch und ärztliche Bewertung Ihrer Unterlagen sind kostenfrei und unverbindlich.'],
      ['Was passiert bei Beschwerden nach meiner Rückkehr?', 'Ihre Ansprechperson bleibt erreichbar und stimmt das weitere Vorgehen mit dem behandelnden Arzt ab. Die Regelungen erhalten Sie vor der Buchung schriftlich.'],
      ['Kann eine Begleitperson mitkommen?', 'Ja. Unterkunft und Transfers für eine Begleitperson können im Paket eingeplant werden.'],
    ],
  },
  ctaBand: { h: 'Bereit für den ersten Schritt?', s: 'In 2 Minuten zu Ihrem persönlichen Angebot – kostenlos und unverbindlich.' },
  footer: {
    about: 'Medizinische Behandlungen in Antalya – organisiert und begleitet von einem festen Team.',
    legal: 'Rechtliches', links: ['Impressum', 'Datenschutz', 'AGB'],
    note: 'Die Inhalte ersetzen keine ärztliche Beratung.',
    facil: 'Esviora Health Travel vermittelt und organisiert medizinische Behandlungen. Die Eingriffe führen unabhängige, in der Türkei zugelassene Ärztinnen und Ärzte in unseren Partnerkrankenhäusern durch.',
  },
  callback: 'Rückruf anfordern',
  form: {
    eyebrow: 'Kostenlose Anfrage', h: 'In 2 Minuten zu Ihrem persönlichen Angebot',
    s: 'Nur die Fragen, die der Arzt für Ihre Behandlung wirklich braucht. Unverbindlich und vertraulich.',
    why: ['Ärztliche Einschätzung Ihrer Unterlagen', 'Festpreis-Angebot inklusive Hotel und Transfers', 'Persönliche Antwort in Ihrer Sprache'],
    step: 'Schritt', stepNames: ['Behandlung', 'Details', 'Kontakt'],
    q1: 'Welche Behandlung interessiert Sie?', q1b: 'Genauer:',
    subs: {
      bariatric: ['Schlauchmagen', 'Magenbypass', 'Magenballon', 'Revision', 'Weiß ich noch nicht'],
      plastic: ['Bauchdeckenstraffung', 'Brust-OP', 'Fettabsaugung', 'BBL', 'Mommy Makeover'],
      hair: ['Haartransplantation', 'Augenbrauen', 'Bart'],
      dental: ['Implantate', 'Veneers', 'Kronen', 'Komplettsanierung'],
      eye: ['LASIK / Femto', 'Linsenimplantat'],
      face: ['Nasenkorrektur', 'Lidstraffung', 'Facelift'],
    },
    q2: 'Ein paar Angaben für den Arzt', height: 'Größe (cm)', weight: 'Gewicht (kg)',
    comorb: 'Bestehende Erkrankungen (optional)', comorbs: ['Diabetes Typ 2', 'Bluthochdruck', 'Schlafapnoe', 'Gelenkbeschwerden', 'Keine'],
    norwood: 'Wie weit ist der Haarausfall? (Norwood-Stufe)',
    dentQ: 'Ihre aktuelle Situation', dentOpts: ['Einzelne Zähne fehlen', 'Viele Zähne fehlen', 'Zahnlos (Ober- oder Unterkiefer)', 'Ästhetik / Verfärbungen'],
    otherQ: 'Was möchten Sie verändern?',
    when: 'Wann möchten Sie behandelt werden?', whens: ['In 1 Monat', 'In 1–3 Monaten', 'In 3–6 Monaten', 'Flexibel'],
    photosNote: 'Fotos und Befunde können Sie nach der Anfrage sicher per WhatsApp oder E-Mail an Ihre Ansprechperson senden.',
    q3: 'Wie erreichen wir Sie?', name: 'Vor- und Nachname', tel: 'Telefon / WhatsApp', cc: 'Ländervorwahl', countrySearch: 'Land suchen…',
    ccHint: 'Vorwahl automatisch anhand Ihrer Sprache gewählt – bei Bedarf ändern.',
    wa: 'Über WhatsApp erreichbar', mail: 'E-Mail (optional)',
    consent: 'Ich willige ein, dass meine Gesundheitsdaten zur Bearbeitung meiner Anfrage verarbeitet werden (Art. 9 DSGVO). Widerruf jederzeit möglich.',
    back: 'Zurück', next: 'Weiter', send: 'Anfrage senden', sending: 'Wird gesendet …', secure: 'SSL-verschlüsselt · Keine Weitergabe an Dritte',
    doneH: 'Vielen Dank!', doneS: 'Ihre Anfrage ist eingegangen. Ihre Ansprechperson meldet sich persönlich bei Ihnen.',
    errName: 'Bitte geben Sie Ihren Namen ein.', errTel: 'Bitte prüfen Sie Ihre Telefonnummer.', errConsent: 'Bitte bestätigen Sie die Einwilligung.', errSend: 'Senden fehlgeschlagen. Bitte versuchen Sie es erneut oder schreiben Sie uns per WhatsApp.',
  },
  countries: { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz', TR: 'Türkei', GB: 'Vereinigtes Königreich', NL: 'Niederlande' },
  inquiryPath: 'anfrage',
};

const tr = {
  langName: 'Türkçe',
  meta: {
    title: "Esviora Health Travel – Antalya'da Tıbbi Tedavi",
    description: "Antalya'da obezite cerrahisi, estetik cerrahi, saç ekimi ve diş tedavisi – otel, transfer ve kişisel danışman dahil.",
  },
  nav: { treatments: 'Tedaviler', process: 'Süreç', safety: 'Güvenlik', faq: 'SSS', cta: 'Ücretsiz Danışmanlık' },
  util: 'Türkçe, Almanca ve İngilizce kişisel danışmanlık',
  hero: {
    eyebrow: "Antalya'da tıbbi tedavi",
    h1: "Türkiye'de tedaviniz – güvenle planlanır, birebir eşlik edilir.",
    sub: 'Anlaşmalı hastanelerimizde obezite cerrahisi, estetik cerrahi, saç ekimi ve diş tedavisi. Otel, transferler ve ilk görüşmeden kontrollere kadar kişisel danışmanınızla.',
    cta2: 'Tedavileri incele',
    trust: ['Sağlık Turizmi Yetki Belgesi', 'Kendi dilinizde sabit danışman', 'Dönüş sonrası takip'],
    journeyT: 'Esviora ile yolculuğunuz',
    journeyBadge: 'Ücretsiz ve bağlayıcı değil',
    journey: [['Ücretsiz doktor değerlendirmesi', 'Fotoğraf ve raporlarınızı online gönderin'], ['Sabit fiyatlı teklif', 'Hastane, otel ve transfer dahil'], ["Antalya'da tedavi", 'Her gün yanınızda bir danışman'], ['Evde takip', 'Görüntülü görüşme ve sabit danışman']],
  },
  certH: 'Lisanslı ve denetimli',
  certs: ['Sağlık Turizmi Yetki Belgesi', 'TÜRSAB üyesi', 'Health Türkiye'],
  treatmentsH: 'Deneyimli uzmanlarla tüm branşlar',
  treatments: {
    bariatric: { n: 'Obezite Cerrahisi', d: 'Tüp mide, mide bypass, revizyon ve mide balonu – beslenme danışmanlığıyla.' },
    plastic: { n: 'Plastik Cerrahi', d: 'Karın germe, meme estetiği, liposuction, germe operasyonları ve BBL.' },
    hair: { n: 'Saç & Kaş Ekimi', d: 'Saç ekimi (FUE/DHI), kaş ve sakal ekimi.' },
    dental: { n: 'Diş Tedavisi', d: 'Dijital planlamayla implant, kron, veneer ve komple ağız rehabilitasyonu.' },
    eye: { n: 'Göz Lazer', d: 'Detaylı ön muayeneyle lazer göz tedavisi.' },
    face: { n: 'Yüz & Boyun', d: 'Burun estetiği, göz kapağı estetiği, yüz ve boyun germe.' },
  },
  pkg: {
    eyebrow: 'Her şey dahil', h: 'Hepsi tek elden – sabit fiyatla.',
    s: 'Siz iyileşmenize odaklanın. Havalimanı karşılamasından evdeki kontrollere kadar gerisini biz organize ederiz.',
    quoteH: 'Size özel sabit fiyatlı teklif', quoteS: 'Belgeleriniz doktor tarafından değerlendirildikten sonra – ücretsiz ve bağlayıcı değil.',
    btn: 'Teklif al',
    items: ['Anlaşmalı hastanede tedavi', 'Ön muayene ve laboratuvar testleri', 'Kahvaltı dahil otel', 'Tüm transferler: Havalimanı · Otel · Hastane', 'Hastanede tercüman', 'Beslenme ve kontrol planı', 'Görüntülü görüşmeyle takip'],
  },
  cmp: {
    eyebrow: 'Karşılaştırma', h: 'Seçim yaparken gerçekten önemli olanlar',
    s: 'Düşük fiyat tek başına bir şey söylemez. Nelerin dahil olduğunu ve sizi kimin tedavi ettiğini karşılaştırın.',
    col0: 'Hizmet', col2: 'Birçok ucuz teklif', yes: 'Dahil', often: 'Çoğu zaman yok', part: 'Kısmen',
    rows: [
      ['Adı belli uzman doktor ameliyat eder', 'often'],
      ['Belgelerinizin önceden doktor değerlendirmesi', 'often'],
      ['Kendi dilinizde sabit danışman', 'often'],
      ['Otel ve tüm transferler', 'part'],
      ['Seyahat öncesi yazılı sabit fiyat teklifi', 'often'],
      ['Takip planı ve görüntülü görüşmeler', 'often'],
      ['Döndükten sonra ulaşılabilirlik', 'often'],
    ],
  },
  steps: {
    eyebrow: 'Süreç', h: 'Beş adımda tedavinize',
    items: [
      ['Başvuru', 'Fotoğraflarınızı ve sağlık formunuzu online gönderin.'],
      ['Doktor değerlendirmesi', 'Uzman doktor belgelerinizi inceler, sabit fiyatlı teklif alırsınız.'],
      ['Planlama', 'Randevu, otel ve transferlerinizi biz ayarlarız.'],
      ['Tedavi', 'Havalimanında karşılama ve her gün yanınızda bir danışman.'],
      ['Takip', 'Görüntülü kontroller ve sabit bir iletişim kişisi.'],
    ],
  },
  safety: {
    eyebrow: 'Güvenlik', h: 'Tedavi öncesinde, sırasında ve sonrasında yanınızdayız',
    items: [
      ['Seyahat öncesi', 'Doktor değerlendirmesi', 'Belgelerinizin uzman tarafından incelenmesi ve kendi dilinizde yazılı bilgilendirme.'],
      ["Antalya'da", 'Birebir eşlik', 'Her randevuda tercüman ve 7/24 acil durum hattı.'],
      ['Dönüşten sonra', 'Planlı takip', 'Kontrol planı ve tedavi ekibinizle görüntülü görüşmeler.'],
      ['Şeffaflık', 'Net kurallar', 'Tüm hizmetler ve koşullar rezervasyon öncesi yazılı olarak iletilir.'],
    ],
  },
  faq: {
    h: 'Sık sorulan sorular', s: 'Sorunuz listede yok mu? Ekibimiz size birebir yanıt verir.',
    items: [
      ["Türkiye'de ne kadar kalmam gerekiyor?", 'Süre tedaviye göre değişir. Kesin süreyi doktor değerlendirmesinden sonra bildiririz; sabit fiyata dahildir.'],
      ['Danışmanlık gerçekten ücretsiz mi?', 'Evet. İlk görüşme ve belgelerinizin doktor tarafından değerlendirilmesi ücretsizdir ve bağlayıcı değildir.'],
      ['Döndükten sonra bir sorun olursa ne olur?', 'Danışmanınız ulaşılabilir kalır ve süreci tedaviyi yapan doktorla birlikte yönetir. Kurallar rezervasyon öncesi yazılı olarak iletilir.'],
      ['Refakatçi getirebilir miyim?', 'Evet. Refakatçinin konaklama ve transferleri pakete eklenebilir.'],
    ],
  },
  ctaBand: { h: 'İlk adımı atmaya hazır mısınız?', s: '2 dakikada size özel teklif – ücretsiz ve bağlayıcı değil.' },
  footer: {
    about: "Antalya'da tıbbi tedaviler – sabit bir ekip tarafından organize edilir ve takip edilir.",
    legal: 'Yasal', links: ['Künye', 'Gizlilik', 'KVKK'],
    note: 'Bu içerikler tıbbi danışmanlığın yerini tutmaz.',
    facil: "Esviora Health Travel tıbbi tedavilere aracılık eder ve organize eder. Tedaviler, anlaşmalı hastanelerimizde Türkiye'de ruhsatlı bağımsız hekimler tarafından yapılır.",
  },
  callback: 'Beni arayın',
  form: {
    eyebrow: 'Ücretsiz başvuru', h: '2 dakikada size özel teklif',
    s: 'Sadece doktorun tedaviniz için gerçekten ihtiyaç duyduğu sorular. Bağlayıcı değildir, gizlidir.',
    why: ['Belgelerinizin doktor tarafından değerlendirilmesi', 'Otel ve transfer dahil sabit fiyatlı teklif', 'Size özel, kişisel dönüş'],
    step: 'Adım', stepNames: ['Tedavi', 'Detaylar', 'İletişim'],
    q1: 'Hangi tedaviyle ilgileniyorsunuz?', q1b: 'Daha detaylı:',
    subs: {
      bariatric: ['Tüp mide', 'Mide bypass', 'Mide balonu', 'Revizyon', 'Henüz bilmiyorum'],
      plastic: ['Karın germe', 'Meme estetiği', 'Liposuction', 'BBL', 'Mommy makeover'],
      hair: ['Saç ekimi', 'Kaş ekimi', 'Sakal ekimi'],
      dental: ['İmplant', 'Veneer', 'Kron', 'Komple tedavi'],
      eye: ['LASIK / Femto', 'Göz içi lens'],
      face: ['Burun estetiği', 'Göz kapağı', 'Yüz germe'],
    },
    q2: 'Doktor için birkaç bilgi', height: 'Boy (cm)', weight: 'Kilo (kg)',
    comorb: 'Mevcut hastalıklar (isteğe bağlı)', comorbs: ['Tip 2 diyabet', 'Yüksek tansiyon', 'Uyku apnesi', 'Eklem ağrıları', 'Yok'],
    norwood: 'Saç dökülmesi ne düzeyde? (Norwood evresi)',
    dentQ: 'Mevcut durumunuz', dentOpts: ['Birkaç diş eksik', 'Çok sayıda diş eksik', 'Dişsiz (alt veya üst çene)', 'Estetik / renk'],
    otherQ: 'Neyi değiştirmek istiyorsunuz?',
    when: 'Ne zaman tedavi olmak istersiniz?', whens: ['1 ay içinde', '1–3 ay', '3–6 ay', 'Esnek'],
    photosNote: 'Fotoğraf ve raporlarınızı başvurudan sonra danışmanınıza WhatsApp veya e-posta ile güvenle gönderebilirsiniz.',
    q3: 'Size nasıl ulaşalım?', name: 'Ad Soyad', tel: 'Telefon / WhatsApp', cc: 'Ülke kodu', countrySearch: 'Ülke ara…',
    ccHint: 'Ülke kodu dilinize göre otomatik seçildi – gerekirse değiştirin.',
    wa: 'WhatsApp üzerinden ulaşılabilirim', mail: 'E-posta (isteğe bağlı)',
    consent: 'Sağlık verilerimin talebimin işlenmesi amacıyla işlenmesine açık rıza veriyorum (KVKK / GDPR). İstediğim zaman geri alabilirim.',
    back: 'Geri', next: 'Devam', send: 'Talebi gönder', sending: 'Gönderiliyor …', secure: 'SSL ile şifreli · Üçüncü kişilerle paylaşılmaz',
    doneH: 'Teşekkürler!', doneS: 'Talebiniz bize ulaştı. Danışmanınız sizinle bizzat iletişime geçecek.',
    errName: 'Lütfen adınızı girin.', errTel: 'Lütfen telefon numaranızı kontrol edin.', errConsent: 'Lütfen onay kutusunu işaretleyin.', errSend: 'Gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp’tan yazın.',
  },
  countries: { DE: 'Almanya', AT: 'Avusturya', CH: 'İsviçre', TR: 'Türkiye', GB: 'Birleşik Krallık', NL: 'Hollanda' },
  inquiryPath: 'basvuru',
};

const en = {
  langName: 'English',
  meta: {
    title: 'Esviora Health Travel – Medical Treatment in Antalya',
    description: 'Bariatric surgery, cosmetic surgery, hair transplants and dentistry in Antalya – with hotel, transfers and a personal coordinator.',
  },
  nav: { treatments: 'Treatments', process: 'How it works', safety: 'Safety', faq: 'FAQ', cta: 'Free consultation' },
  util: 'Personal support in English, German and Turkish',
  hero: {
    eyebrow: 'Medical treatment in Antalya',
    h1: 'Your treatment in Türkiye – carefully planned, personally guided.',
    sub: 'Bariatric surgery, cosmetic surgery, hair transplants and dentistry at our partner hospitals in Antalya. Hotel, transfers and a dedicated coordinator from your first call to aftercare.',
    cta2: 'Explore treatments',
    trust: ['Health tourism licence', 'One dedicated coordinator in your language', 'Aftercare after you return home'],
    journeyT: 'Your journey with Esviora',
    journeyBadge: 'Free & non-binding',
    journey: [['Free medical review', 'Send photos and reports online'], ['Fixed-price quote', 'Hospital, hotel and transfers included'], ['Treatment in Antalya', 'Personal support every day'], ['Aftercare at home', 'Video check-ups and one dedicated coordinator']],
  },
  certH: 'Licensed and verified',
  certs: ['Health tourism licence', 'TÜRSAB member', 'Health Türkiye'],
  treatmentsH: 'Specialist care across every field',
  treatments: {
    bariatric: { n: 'Weight Loss Surgery', d: 'Gastric sleeve, gastric bypass, revision surgery and gastric balloon – with nutrition support.' },
    plastic: { n: 'Plastic Surgery', d: 'Tummy tuck, breast surgery, liposuction, lifts and BBL.' },
    hair: { n: 'Hair & Eyebrows', d: 'Hair transplant (FUE/DHI), eyebrow and beard transplant.' },
    dental: { n: 'Dentistry', d: 'Implants, crowns, veneers and full-mouth restorations, digitally planned.' },
    eye: { n: 'Laser Eye Surgery', d: 'Laser vision correction after a thorough assessment.' },
    face: { n: 'Face & Neck', d: 'Rhinoplasty, eyelid surgery, face and neck lift.' },
  },
  pkg: {
    eyebrow: 'All-inclusive', h: 'Everything in one place – at a fixed price.',
    s: 'You focus on recovery. We organise everything else, from airport pick-up to aftercare at home.',
    quoteH: 'Your personal fixed-price quote', quoteS: 'After a doctor reviews your documents – free and non-binding.',
    btn: 'Get a quote',
    items: ['Treatment at a partner hospital', 'Pre-op checks and lab tests', 'Hotel with breakfast', 'All transfers: airport · hotel · hospital', 'Interpreter on site', 'Nutrition and aftercare plan', 'Follow-up via video consultation'],
  },
  cmp: {
    eyebrow: 'Comparison', h: 'What really matters when you choose',
    s: 'A low price alone tells you little. Compare what is included – and who treats you.',
    col0: 'Service', col2: 'Many budget offers', yes: 'Included', often: 'Often not', part: 'Partly',
    rows: [
      ['A named specialist performs your surgery', 'often'],
      ['Medical review of your documents in advance', 'often'],
      ['One dedicated coordinator in your language', 'often'],
      ['Hotel and all transfers', 'part'],
      ['Written fixed-price quote before you travel', 'often'],
      ['Aftercare plan and video consultations', 'often'],
      ['Reachable after you return home', 'often'],
    ],
  },
  steps: {
    eyebrow: 'How it works', h: 'Five steps to your treatment',
    items: [
      ['Enquiry', 'Send photos and a health questionnaire online.'],
      ['Medical review', 'A specialist reviews your file. You receive a fixed-price quote.'],
      ['Planning', 'We book your date, hotel and transfers.'],
      ['Treatment', 'Airport pick-up and support every single day.'],
      ['Aftercare', 'Video check-ups and one dedicated contact.'],
    ],
  },
  safety: {
    eyebrow: 'Safety', h: 'Supported before, during and after treatment',
    items: [
      ['Before you travel', 'Medical review', 'A specialist reviews your documents; written information in your language.'],
      ['In Antalya', 'Personal support', 'An interpreter at every appointment and a 24/7 emergency number.'],
      ['After you return', 'Structured aftercare', 'Aftercare plan and video consultations with your treatment team.'],
      ['Transparency', 'Clear terms', 'All services and terms are confirmed in writing before you book.'],
    ],
  },
  faq: {
    h: 'Frequently asked questions', s: 'Can’t find your question? Our team will answer you personally.',
    items: [
      ['How long do I need to stay in Türkiye?', 'It depends on the procedure. We confirm the exact stay after the medical review – it is included in the fixed price.'],
      ['Is the consultation really free?', 'Yes. The first call and the medical review of your documents are free and non-binding.'],
      ['What if I have problems after I return home?', 'Your coordinator stays available and agrees next steps with your surgeon. You receive the terms in writing before booking.'],
      ['Can someone come with me?', 'Yes. Accommodation and transfers for a companion can be added to your package.'],
    ],
  },
  ctaBand: { h: 'Ready to take the first step?', s: 'Your personal quote in 2 minutes – free and non-binding.' },
  footer: {
    about: 'Medical treatment in Antalya – organised and supported by one dedicated team.',
    legal: 'Legal', links: ['Imprint', 'Privacy', 'Terms'],
    note: 'This content does not replace medical advice.',
    facil: 'Esviora Health Travel arranges and organises medical treatment. Procedures are performed by independent doctors licensed in Türkiye at our partner hospitals.',
  },
  callback: 'Request a call back',
  form: {
    eyebrow: 'Free enquiry', h: 'Your personal quote in 2 minutes',
    s: 'Only the questions the doctor really needs for your treatment. Non-binding and confidential.',
    why: ['Medical review of your documents', 'Fixed-price quote including hotel and transfers', 'A personal reply from your coordinator'],
    step: 'Step', stepNames: ['Treatment', 'Details', 'Contact'],
    q1: 'Which treatment are you interested in?', q1b: 'More specifically:',
    subs: {
      bariatric: ['Gastric sleeve', 'Gastric bypass', 'Gastric balloon', 'Revision', 'Not sure yet'],
      plastic: ['Tummy tuck', 'Breast surgery', 'Liposuction', 'BBL', 'Mommy makeover'],
      hair: ['Hair transplant', 'Eyebrows', 'Beard'],
      dental: ['Implants', 'Veneers', 'Crowns', 'Full-mouth'],
      eye: ['LASIK / Femto', 'Lens implant'],
      face: ['Rhinoplasty', 'Eyelid surgery', 'Facelift'],
    },
    q2: 'A few details for the doctor', height: 'Height (cm)', weight: 'Weight (kg)',
    comorb: 'Existing conditions (optional)', comorbs: ['Type 2 diabetes', 'High blood pressure', 'Sleep apnoea', 'Joint pain', 'None'],
    norwood: 'How advanced is the hair loss? (Norwood stage)',
    dentQ: 'Your current situation', dentOpts: ['A few teeth missing', 'Many teeth missing', 'No teeth (upper or lower jaw)', 'Aesthetics / discolouration'],
    otherQ: 'What would you like to change?',
    when: 'When would you like treatment?', whens: ['Within 1 month', 'In 1–3 months', 'In 3–6 months', 'Flexible'],
    photosNote: 'After your enquiry you can send photos and reports securely to your coordinator via WhatsApp or email.',
    q3: 'How can we reach you?', name: 'Full name', tel: 'Phone / WhatsApp', cc: 'Country code', countrySearch: 'Search country…',
    ccHint: 'Country code pre-selected from your language – change it if needed.',
    wa: 'Reachable on WhatsApp', mail: 'Email (optional)',
    consent: 'I consent to my health data being processed to handle my enquiry (GDPR Art. 9). I can withdraw at any time.',
    back: 'Back', next: 'Continue', send: 'Send enquiry', sending: 'Sending …', secure: 'SSL encrypted · Never shared with third parties',
    doneH: 'Thank you!', doneS: 'We have received your enquiry. Your coordinator will contact you personally.',
    errName: 'Please enter your name.', errTel: 'Please check your phone number.', errConsent: 'Please tick the consent box.', errSend: 'Sending failed. Please try again or message us on WhatsApp.',
  },
  countries: { DE: 'Germany', AT: 'Austria', CH: 'Switzerland', TR: 'Türkiye', GB: 'United Kingdom', NL: 'Netherlands' },
  inquiryPath: 'enquiry',
};

const DICTS = { de, tr, en, es };

export function getDict(locale) {
  return DICTS[locale] || DICTS[DEFAULT_LOCALE];
}

// Phone country codes: main markets first, then all of Europe + USA + Russia
export const DIAL = {
  DE: '+49', AT: '+43', CH: '+41', TR: '+90', GB: '+44', NL: '+31',
  AL: '+355', AD: '+376', AM: '+374', AZ: '+994', BY: '+375', BE: '+32', BA: '+387', BG: '+359', HR: '+385', CY: '+357',
  CZ: '+420', DK: '+45', EE: '+372', FI: '+358', FR: '+33', GE: '+995', GR: '+30', HU: '+36', IS: '+354', IE: '+353',
  IT: '+39', XK: '+383', LV: '+371', LI: '+423', LT: '+370', LU: '+352', MT: '+356', MD: '+373', MC: '+377', ME: '+382',
  MK: '+389', NO: '+47', PL: '+48', PT: '+351', RO: '+40', RU: '+7', SM: '+378', RS: '+381', SK: '+421', SI: '+386',
  ES: '+34', SE: '+46', UA: '+380', VA: '+39', US: '+1',
  // Further countries – off by default, can be switched on in Admin → Ayarlar
  CA: '+1', SA: '+966', AE: '+971', QA: '+974', KW: '+965', BH: '+973', OM: '+968', IQ: '+964', IR: '+98', IL: '+972',
  JO: '+962', LB: '+961', SY: '+963', EG: '+20', MA: '+212', DZ: '+213', TN: '+216', LY: '+218', KZ: '+7', UZ: '+998',
  TM: '+993', KG: '+996', TJ: '+992', AF: '+93', IN: '+91', PK: '+92', BD: '+880', CN: '+86', JP: '+81', KR: '+82',
  ID: '+62', MY: '+60', SG: '+65', TH: '+66', VN: '+84', PH: '+63', AU: '+61', NZ: '+64', MX: '+52', BR: '+55',
  AR: '+54', CL: '+56', CO: '+57', ZA: '+27', NG: '+234', KE: '+254',
};
// Countries shown on the site when nothing has been configured in the admin panel
export const DEFAULT_COUNTRIES = ['DE', 'AT', 'CH', 'TR', 'GB', 'NL', 'AL', 'AD', 'AM', 'AZ', 'BY', 'BE', 'BA', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'GE', 'GR', 'HU', 'IS', 'IE', 'IT', 'XK', 'LV', 'LI', 'LT', 'LU', 'MT', 'MD', 'MC', 'ME', 'MK', 'NO', 'PL', 'PT', 'RO', 'RU', 'SM', 'RS', 'SK', 'SI', 'ES', 'SE', 'UA', 'VA', 'US'];
export const COUNTRY_TOP = ['DE', 'AT', 'CH', 'NL', 'GB', 'TR'];
export const COUNTRY_CODES = Object.keys(DIAL);
const PH = { DE: '1512 3456789', AT: '664 1234567', CH: '78 123 45 67', TR: '532 123 45 67', GB: '7400 123456', NL: '6 12345678', US: '201 555 0123', FR: '6 12 34 56 78', BE: '470 12 34 56', RU: '912 345 67 89', IT: '312 345 6789', ES: '612 34 56 78', PL: '512 345 678' };
export const PHONE_PLACEHOLDER = new Proxy(PH, { get: (o, k) => o[k] || '' });

/* Country names in the page language, main markets first then A–Z */
export function countryOptions(locale, codes = DEFAULT_COUNTRIES) {
  let dn = null;
  try {
    dn = new Intl.DisplayNames([locale], { type: 'region' });
  } catch {
    dn = null;
  }
  const n = (c) => (c === 'XK' ? 'Kosovo' : dn ? dn.of(c) : c);
  const top = COUNTRY_TOP.filter((c) => codes.includes(c)).map((c) => [c, n(c)]);
  const rest = codes.filter((c) => !COUNTRY_TOP.includes(c)).map((c) => [c, n(c)]).sort((a, b) => a[1].localeCompare(b[1], locale));
  return [...top, ...rest];
}
export const DEFAULT_COUNTRY = { de: 'DE', tr: 'TR', en: 'GB', es: 'ES' };
