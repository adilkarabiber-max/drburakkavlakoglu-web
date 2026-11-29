// Legal pages (imprint, privacy, cookies) in DE / TR / EN / ES.
// Company details come from Admin → Ayarlar → Yasal bilgiler (site_settings.company); empty fields are left out.

export const LEGAL_SLUGS = {
  imprint: { de: 'impressum', tr: 'kunye', en: 'imprint', es: 'aviso-legal' },
  privacy: { de: 'datenschutz', tr: 'gizlilik-ve-kvkk', en: 'privacy-policy', es: 'politica-de-privacidad' },
  cookies: { de: 'cookie-richtlinie', tr: 'cerez-politikasi', en: 'cookie-policy', es: 'politica-de-cookies' },
};
export const LEGAL_KEYS = Object.keys(LEGAL_SLUGS);
export const legalHref = (locale, key) => `/${locale}/${LEGAL_SLUGS[key][locale]}`;
export const legalKeyFromSlug = (locale, slug) => LEGAL_KEYS.find((k) => LEGAL_SLUGS[k][locale] === slug) || null;

export const LEGAL_TITLES = {
  imprint: { de: 'Impressum', tr: 'Künye', en: 'Imprint', es: 'Aviso legal' },
  privacy: { de: 'Datenschutzerklärung', tr: 'Gizlilik Politikası ve KVKK Aydınlatma Metni', en: 'Privacy Policy', es: 'Política de privacidad' },
  cookies: { de: 'Cookie-Richtlinie', tr: 'Çerez Politikası', en: 'Cookie Policy', es: 'Política de cookies' },
};
export const LEGAL_UPDATED = { de: 'Stand: November 2026', tr: 'Son güncelleme: Kasım 2026', en: 'Last updated: November 2026', es: 'Última actualización: noviembre de 2026' };

// Company block, built only from filled-in fields
function companyLines(co, c, L) {
  const lab = {
    de: { rep: 'Vertreten durch', tel: 'Telefon', mail: 'E-Mail', reg: 'Handelsregister', tax: 'Steuernummer', mersis: 'MERSİS-Nr.', tursab: 'TÜRSAB-Mitgliedsnummer', lic: 'Genehmigung für Gesundheitstourismus (T.C. Sağlık Bakanlığı)' },
    tr: { rep: 'Yetkili', tel: 'Telefon', mail: 'E-posta', reg: 'Ticaret sicil no', tax: 'Vergi dairesi / no', mersis: 'MERSİS no', tursab: 'TÜRSAB belge no', lic: 'Sağlık Turizmi Yetki Belgesi (T.C. Sağlık Bakanlığı)' },
    en: { rep: 'Represented by', tel: 'Phone', mail: 'Email', reg: 'Trade register', tax: 'Tax number', mersis: 'MERSİS no.', tursab: 'TÜRSAB membership no.', lic: 'Health tourism authorisation (Turkish Ministry of Health)' },
    es: { rep: 'Representada por', tel: 'Teléfono', mail: 'Correo electrónico', reg: 'Registro mercantil', tax: 'Número fiscal', mersis: 'N.º MERSİS', tursab: 'N.º de socio TÜRSAB', lic: 'Autorización de turismo de salud (Ministerio de Sanidad de Turquía)' },
  }[L];
  const tax = [co.tax_office, co.tax_no].filter(Boolean).join(' / ');
  return [
    co.name || 'Esviora Health Travel',
    co.address || c.address,
    co.representative ? `${lab.rep}: ${co.representative}` : null,
    c.phone ? `${lab.tel}: ${c.phone}` : null,
    c.email ? `${lab.mail}: ${c.email}` : null,
    co.trade_register ? `${lab.reg}: ${co.trade_register}` : null,
    tax ? `${lab.tax}: ${tax}` : null,
    co.mersis ? `${lab.mersis}: ${co.mersis}` : null,
    co.tursab_no ? `${lab.tursab}: ${co.tursab_no}` : null,
    co.health_licence ? `${lab.lic}: ${co.health_licence}` : null,
  ].filter(Boolean);
}

// Returns [{ h, p: [...] , list: [...], lines: [...], table: { head, rows } }]
export function legalContent(key, L, settings = {}) {
  const co = settings.company || {};
  const c = settings.contact || {};
  const who = companyLines(co, c, L);
  const mail = c.email || 'info@example.com';
  const name = co.name || 'Esviora Health Travel';
  const euRep = co.eu_rep ? [co.eu_rep] : null;
  return BUILD[key][L]({ who, mail, name, euRep });
}

const COOKIE_ROWS = {
  de: [
    ['esv-consent-v1', 'Esviora (lokaler Speicher)', 'Speichert Ihre Auswahl im Cookie-Hinweis', 'bis zur Löschung', 'notwendig'],
    ['esv_cc', 'Esviora (Cookie)', 'Ihr Land (aus der IP-Adresse abgeleitet), damit die passenden Einwilligungsregeln gelten', '7 Tage', 'notwendig'],
    ['esv-chat-v1 (falls genutzt)', 'Esviora (lokaler Speicher)', 'Hält einen begonnenen Chat in diesem Browser offen', 'bis zur Löschung', 'notwendig'],
    ['_ga, _ga_*', 'Google Analytics', 'Unterscheidet Besucher für Reichweitenstatistik', 'bis 2 Jahre', 'Statistik'],
    ['_gcl_au', 'Google Ads / Tag Manager', 'Misst, ob eine Anzeige zu einer Anfrage geführt hat', '90 Tage', 'Marketing'],
    ['_fbp', 'Meta Pixel', 'Erkennt Besucher für Messung und Ausspielung von Meta-Anzeigen', '90 Tage', 'Marketing'],
  ],
  tr: [
    ['esv-consent-v1', 'Esviora (yerel depolama)', 'Çerez bildirimindeki tercihinizi saklar', 'silinene kadar', 'zorunlu'],
    ['esv_cc', 'Esviora (çerez)', 'Doğru onay kurallarının uygulanması için ülkeniz (IP adresinden çıkarılır)', '7 gün', 'zorunlu'],
    ['esv-chat-v1 (kullanılırsa)', 'Esviora (yerel depolama)', 'Başlatılan sohbeti bu tarayıcıda açık tutar', 'silinene kadar', 'zorunlu'],
    ['_ga, _ga_*', 'Google Analytics', 'Ziyaret istatistikleri için ziyaretçileri ayırt eder', '2 yıla kadar', 'istatistik'],
    ['_gcl_au', 'Google Ads / Tag Manager', 'Bir reklamın başvuruya dönüşüp dönüşmediğini ölçer', '90 gün', 'pazarlama'],
    ['_fbp', 'Meta Pixel', 'Meta reklamlarının ölçümü ve gösterimi için ziyaretçiyi tanır', '90 gün', 'pazarlama'],
  ],
  en: [
    ['esv-consent-v1', 'Esviora (local storage)', 'Stores your choice in the cookie notice', 'until deleted', 'necessary'],
    ['esv_cc', 'Esviora (cookie)', 'Your country (derived from your IP address) so the right consent rules apply', '7 days', 'necessary'],
    ['esv-chat-v1 (if used)', 'Esviora (local storage)', 'Keeps a started chat open in this browser', 'until deleted', 'necessary'],
    ['_ga, _ga_*', 'Google Analytics', 'Distinguishes visitors for audience statistics', 'up to 2 years', 'statistics'],
    ['_gcl_au', 'Google Ads / Tag Manager', 'Measures whether an ad led to an enquiry', '90 days', 'marketing'],
    ['_fbp', 'Meta Pixel', 'Recognises visitors to measure and deliver Meta ads', '90 days', 'marketing'],
  ],
  es: [
    ['esv-consent-v1', 'Esviora (almacenamiento local)', 'Guarda su elección en el aviso de cookies', 'hasta que se borre', 'necesaria'],
    ['esv_cc', 'Esviora (cookie)', 'Su país (derivado de su dirección IP) para aplicar las reglas de consentimiento correctas', '7 días', 'necesaria'],
    ['esv-chat-v1 (si se usa)', 'Esviora (almacenamiento local)', 'Mantiene abierto en este navegador un chat iniciado', 'hasta que se borre', 'necesaria'],
    ['_ga, _ga_*', 'Google Analytics', 'Distingue a los visitantes para estadísticas de audiencia', 'hasta 2 años', 'estadística'],
    ['_gcl_au', 'Google Ads / Tag Manager', 'Mide si un anuncio dio lugar a una solicitud', '90 días', 'marketing'],
    ['_fbp', 'Meta Pixel', 'Reconoce a los visitantes para medir y mostrar anuncios de Meta', '90 días', 'marketing'],
  ],
};

const BUILD = {
  imprint: {
    de: ({ who, mail }) => [
      { h: 'Angaben gemäß § 5 DDG', lines: who },
      { h: 'Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)', lines: [who[0], who[1]].filter(Boolean) },
      { h: 'Tätigkeit', p: ['Esviora Health Travel vermittelt und organisiert medizinische Behandlungen in der Türkei. Die Behandlungen selbst werden von unabhängigen, in der Türkei zugelassenen Ärztinnen und Ärzten in unseren Partnerkrankenhäusern durchgeführt. Die Inhalte dieser Website dienen der allgemeinen Information und ersetzen keine ärztliche Beratung.'] },
      { h: 'Verbraucherstreitbeilegung', p: ['Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'] },
      { h: 'Haftung für Inhalte und Links', p: ['Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen aber keine Gewähr für Vollständigkeit und Aktualität. Für Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich; bei Bekanntwerden von Rechtsverletzungen entfernen wir entsprechende Links umgehend.', `Kontakt bei Hinweisen: ${mail}`] },
    ],
    tr: ({ who, mail }) => [
      { h: 'Şirket bilgileri', lines: who },
      { h: 'Faaliyet', p: ["Esviora Health Travel, Türkiye'de tıbbi tedavilere aracılık eder ve bunları organize eder. Tedaviler, anlaşmalı hastanelerimizde Türkiye'de ruhsatlı bağımsız hekimler tarafından yapılır. Bu sitedeki içerikler genel bilgilendirme amaçlıdır ve hekim muayenesinin yerini tutmaz."] },
      { h: 'İçerik ve bağlantılar', p: ['Sitedeki içerikleri özenle hazırlıyoruz, ancak eksiksiz ve güncel olduklarını garanti edemeyiz. Bağlantı verilen dış sitelerin içeriğinden yalnızca o sitelerin sahipleri sorumludur; hukuka aykırı bir içerik fark ettiğimizde ilgili bağlantıyı kaldırırız.', `Bildirimleriniz için: ${mail}`] },
    ],
    en: ({ who, mail }) => [
      { h: 'Company details', lines: who },
      { h: 'What we do', p: ['Esviora Health Travel arranges and organises medical treatment in Türkiye. Treatments are performed by independent doctors licensed in Türkiye at our partner hospitals. The content of this website is general information and does not replace a consultation with a doctor.'] },
      { h: 'Consumer dispute resolution', p: ['We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.'] },
      { h: 'Liability for content and links', p: ['We prepare the content of this website with care but cannot guarantee that it is complete and up to date. The operators of linked external sites are solely responsible for their content; we remove links promptly if we become aware of any infringement.', `Contact for notices: ${mail}`] },
    ],
    es: ({ who, mail }) => [
      { h: 'Datos de la empresa', lines: who },
      { h: 'Nuestra actividad', p: ['Esviora Health Travel intermedia y organiza tratamientos médicos en Turquía. Los tratamientos los realizan médicos independientes con licencia en Turquía en nuestros hospitales colaboradores. El contenido de este sitio web es información general y no sustituye una consulta médica.'] },
      { h: 'Resolución de litigios de consumo', p: ['No estamos dispuestos ni obligados a participar en procedimientos de resolución de litigios ante una junta arbitral de consumo.'] },
      { h: 'Responsabilidad por contenidos y enlaces', p: ['Elaboramos el contenido de este sitio web con cuidado, pero no podemos garantizar que esté completo y actualizado. Los operadores de los sitios externos enlazados son los únicos responsables de su contenido; si tenemos conocimiento de alguna infracción, retiramos el enlace de inmediato.', `Contacto para avisos: ${mail}`] },
    ],
  },

  privacy: {
    de: ({ who, mail, euRep }) => [
      { p: ['Diese Erklärung informiert Sie darüber, welche personenbezogenen Daten wir verarbeiten, wenn Sie unsere Website nutzen oder uns eine Anfrage senden, und welche Rechte Sie haben.'] },
      { h: '1. Verantwortlicher', lines: who },
      ...(euRep ? [{ h: 'Vertreter in der EU (Art. 27 DSGVO)', lines: euRep }] : []),
      { h: '2. Hosting und Server', p: ['Die Website wird bei Vercel Inc. (USA) betrieben. Beim Aufruf verarbeitet Vercel technisch notwendige Daten wie IP-Adresse, Datum und Uhrzeit, aufgerufene Seite und Browsertyp, um die Seite auszuliefern und vor Angriffen zu schützen. Unsere Datenbank und hochgeladene Dateien liegen bei Supabase in Frankfurt (EU). Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (sicherer, stabiler Betrieb).'] },
      { h: '3. Eigene Besucherstatistik', p: ['Für eine einfache Statistik speichern wir pro Seitenaufruf die Seite, Sprache, Gerätetyp, Herkunftsseite, Kampagnenparameter sowie Land, Region und Stadt (vom Hoster aus der IP-Adresse abgeleitet). Die IP-Adresse selbst wird nicht gespeichert; Besucher werden mit einem täglich wechselnden, nicht rückführbaren Kennwert gezählt. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.'] },
      { h: '4. Anfrageformulare', p: ['Wenn Sie ein Formular senden, verarbeiten wir Ihre Angaben: Name, Telefonnummer, optional E-Mail, Wohnsitzland, gewünschte Behandlung und Zeitraum, Ihre Nachricht sowie freiwillige Gesundheitsangaben (z. B. Größe, Gewicht, BMI, Haaranalyse) und hochgeladene Fotos oder Befunde. Zweck ist die Beantwortung Ihrer Anfrage, die ärztliche Vorabeinschätzung und die Organisation Ihrer Behandlung.', 'Gesundheitsdaten verarbeiten wir nur mit Ihrer ausdrücklichen Einwilligung (Art. 9 Abs. 2 lit. a DSGVO), die Sie im Formular erteilen und jederzeit mit Wirkung für die Zukunft widerrufen können. Im Übrigen ist Rechtsgrundlage Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen). Hochgeladene Dateien werden nicht öffentlich gespeichert und sind nur für unser Team zugänglich.', 'Wenn Sie zusätzlich der Zusendung von Informationen und Angeboten zustimmen, nutzen wir Ihre Kontaktdaten dafür (Art. 6 Abs. 1 lit. a DSGVO); auch diese Einwilligung können Sie jederzeit widerrufen.'] },
      { h: '5. Weitergabe an Partnerkrankenhäuser und Ärzte', p: ['Für die ärztliche Einschätzung und Planung geben wir die dafür nötigen Angaben an das behandelnde Partnerkrankenhaus bzw. die behandelnde Ärztin oder den behandelnden Arzt in der Türkei weiter.'] },
      { h: '6. WhatsApp und Live-Chat', p: ['Über die WhatsApp-Schaltflächen und den Live-Chat gelangen Sie zu WhatsApp (WhatsApp Ireland Ltd. / Meta). Dabei gelten die Datenschutzbestimmungen von WhatsApp; Inhalte Ihrer Nachrichten erhalten wir, sobald Sie uns schreiben. Rechtsgrundlage: Art. 6 Abs. 1 lit. b und f DSGVO.'] },
      { h: '7. Meta-Lead-Formulare', p: ['Wenn Sie ein Anfrageformular in einer Facebook- oder Instagram-Anzeige ausfüllen, übermittelt Meta Ihre Angaben an uns; wir übernehmen sie über Google Tabellen in unser Kundensystem. Zweck und Rechtsgrundlage wie unter Nr. 4.'] },
      { h: '8. Analyse- und Marketingdienste', p: ['Wir nutzen Google Tag Manager, Google Analytics 4 und Google Ads (Google Ireland Ltd. / Google LLC) sowie den Meta Pixel (Meta Platforms Ireland Ltd.), um Besuche auszuwerten und den Erfolg unserer Anzeigen zu messen, z. B. ob eine Anzeige zu einer Anfrage geführt hat. Dabei werden Cookies bzw. Kennungen gesetzt und Nutzungsdaten an die Anbieter übertragen.', 'Für Besucher aus der EU, dem EWR, dem Vereinigten Königreich und der Schweiz werden Google-Analyse- und Werbe-Cookies erst nach Ihrer Einwilligung im Cookie-Hinweis gesetzt (Art. 6 Abs. 1 lit. a DSGVO, § 25 TDDDG). Der Meta Pixel wird beim Aufruf jeder Seite geladen. Ihre Auswahl können Sie jederzeit über „Cookie-Einstellungen“ im Fußbereich ändern. Details enthält unsere Cookie-Richtlinie.'] },
      { h: '9. Übermittlung in Drittländer', p: ['Unser Unternehmen hat seinen Sitz in der Türkei. Für die Türkei besteht kein Angemessenheitsbeschluss der EU-Kommission; die Übermittlung Ihrer Anfragedaten dorthin erfolgt, weil sie zur Bearbeitung Ihrer Anfrage und zur Durchführung der Behandlung erforderlich ist bzw. auf Ihrer ausdrücklichen Einwilligung (Art. 49 Abs. 1 lit. a und b DSGVO). Google, Meta und Vercel können Daten in den USA verarbeiten; sie sind nach dem EU-US Data Privacy Framework zertifiziert, ergänzend gelten EU-Standardvertragsklauseln.'] },
      { h: '10. Speicherdauer', p: ['Wir speichern Anfragedaten, solange es für Ihre Anfrage und eine mögliche Behandlung nötig ist, und löschen sie danach, sofern keine gesetzlichen Aufbewahrungspflichten bestehen oder Sie Ihre Einwilligung widerrufen.'] },
      { h: '11. Ihre Rechte', p: ['Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO) sowie das Recht, erteilte Einwilligungen jederzeit zu widerrufen. Sie können sich außerdem bei einer Datenschutzaufsichtsbehörde beschweren, insbesondere in dem Land, in dem Sie wohnen.', `Schreiben Sie uns dazu an ${mail}.`] },
      { h: '12. Sicherheit', p: ['Die Übertragung erfolgt verschlüsselt (HTTPS). Der Zugriff auf Anfragen ist auf berechtigte Mitarbeitende mit persönlichem Login beschränkt.'] },
    ],
    tr: ({ who, mail }) => [
      { p: ['Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) md. 10 kapsamındaki aydınlatma yükümlülüğümüz ve Avrupa Birliği Genel Veri Koruma Tüzüğü (GDPR) uyarınca, sitemizi kullandığınızda veya bize başvurduğunuzda hangi kişisel verilerinizi nasıl işlediğimizi açıklar.'] },
      { h: '1. Veri sorumlusu', lines: who },
      { h: '2. Barındırma ve sunucular', p: ["Site Vercel Inc. (ABD) altyapısında çalışır. Sayfa açıldığında Vercel, sayfanın iletilmesi ve saldırılara karşı korunması için IP adresi, tarih-saat, açılan sayfa ve tarayıcı türü gibi teknik verileri işler. Veritabanımız ve yüklenen dosyalar Supabase'in Frankfurt (AB) sunucularındadır. Hukuki sebep: meşru menfaat (KVKK md. 5/2-f, GDPR md. 6/1-f)."] },
      { h: '3. Kendi ziyaret istatistiğimiz', p: ['Basit bir istatistik için her sayfa açılışında sayfa, dil, cihaz türü, gelinen site, kampanya parametreleri ile ülke, bölge ve şehir bilgisini (barındırma sağlayıcısı tarafından IP adresinden çıkarılır) kaydederiz. IP adresinin kendisi saklanmaz; ziyaretçiler her gün değişen, geri çözülemeyen bir değerle sayılır.'] },
      { h: '4. Başvuru formları', p: ['Form gönderdiğinizde ad soyad, telefon, isteğe bağlı e-posta, yaşadığınız ülke, ilgilendiğiniz tedavi ve dönem, mesajınız ile isteğe bağlı sağlık bilgileriniz (boy, kilo, BMI, saç analizi gibi) ve yüklediğiniz fotoğraf veya raporlar işlenir. Amaç; başvurunuzu yanıtlamak, hekim ön değerlendirmesini almak ve tedavinizi organize etmektir. Veriler, elektronik ortamda form aracılığıyla toplanır.', 'Sağlık verilerinizi yalnızca formda verdiğiniz açık rızaya dayanarak işleriz (KVKK md. 6, GDPR md. 9/2-a); rızanızı istediğiniz zaman geri alabilirsiniz. Diğer veriler için hukuki sebep, bir sözleşmenin kurulmasıyla doğrudan ilgili olmasıdır (KVKK md. 5/2-c). Yüklenen dosyalar herkese açık değildir, yalnızca ekibimiz erişebilir.', 'Bilgilendirme ve kampanya iletilerine ayrıca onay verirseniz, iletişim bilgilerinizi bu amaçla da kullanırız (6563 sayılı Kanun); bu onayı da istediğiniz zaman geri alabilirsiniz.'] },
      { h: '5. Aktarım', p: ['Hekim değerlendirmesi ve tedavi planlaması için gerekli bilgileri anlaşmalı hastaneye ve tedaviyi yapacak hekime aktarırız. Ayrıca hizmet aldığımız barındırma (Vercel, Supabase), ölçüm ve reklam (Google, Meta) ve mesajlaşma (WhatsApp) sağlayıcıları verileri bizim adımıza işler; bu sağlayıcıların bir kısmı yurt dışındadır (AB ve ABD). Yurt dışına aktarım KVKK md. 9 kapsamındaki şartlara uygun olarak yapılır.'] },
      { h: '6. WhatsApp ve canlı destek', p: ["WhatsApp butonları ve canlı destek sizi WhatsApp'a (Meta) yönlendirir. Bu aşamada WhatsApp'ın gizlilik kuralları geçerlidir; bize yazdığınızda mesajlarınızın içeriği bize ulaşır."] },
      { h: '7. Meta (Facebook/Instagram) başvuru formları', p: ['Facebook veya Instagram reklamındaki bir formu doldurursanız Meta bilgilerinizi bize iletir; bunları Google E-Tablolar üzerinden müşteri sistemimize aktarırız. Amaç ve hukuki sebep 4. maddedeki gibidir.'] },
      { h: '8. Ölçüm ve reklam hizmetleri', p: ['Ziyaretleri analiz etmek ve reklamlarımızın başarısını ölçmek için Google Tag Manager, Google Analytics 4, Google Ads ve Meta Pixel kullanırız. Bu sırada çerezler veya tanımlayıcılar kullanılır ve kullanım verileri sağlayıcılara aktarılır.', 'AB, AEA, Birleşik Krallık ve İsviçre’den gelen ziyaretçilerde Google ölçüm ve reklam çerezleri ancak çerez bildiriminde onay verildikten sonra kullanılır. Diğer ülkelerde varsayılan olarak açıktır. Meta Pixel her sayfada yüklenir. Tercihinizi altbilgideki “Çerez ayarları” bağlantısından istediğiniz zaman değiştirebilirsiniz. Ayrıntılar Çerez Politikamızdadır.'] },
      { h: '9. Saklama süresi', p: ['Başvuru verilerinizi başvurunuz ve olası tedaviniz için gerekli olduğu sürece saklarız; yasal saklama yükümlülüğü yoksa veya rızanızı geri alırsanız sileriz ya da anonim hale getiririz.'] },
      { h: '10. Haklarınız (KVKK md. 11)', p: ['Kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işleme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, KVKK md. 7 şartları çerçevesinde silinmesini veya yok edilmesini ve bu işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme ve kanuna aykırı işleme sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme haklarına sahipsiniz. AB’de yaşıyorsanız GDPR md. 15–21 kapsamındaki haklarınız ve bir denetim makamına şikâyet hakkınız da saklıdır.', `Başvurularınızı ${mail} adresine iletebilirsiniz.`] },
      { h: '11. Güvenlik', p: ['Veriler şifreli bağlantı (HTTPS) ile iletilir. Başvurulara yalnızca kişisel kullanıcı hesabı olan yetkili çalışanlarımız erişebilir.'] },
    ],
    en: ({ who, mail, euRep }) => [
      { p: ['This policy explains which personal data we process when you use our website or send us an enquiry, and what rights you have under the GDPR and, where applicable, the UK GDPR.'] },
      { h: '1. Controller', lines: who },
      ...(euRep ? [{ h: 'EU representative (Art. 27 GDPR)', lines: euRep }] : []),
      { h: '2. Hosting and servers', p: ['The website runs on Vercel Inc. (USA). When a page is requested, Vercel processes technically necessary data such as IP address, date and time, the page requested and browser type to deliver the page and protect it against attacks. Our database and uploaded files are stored with Supabase in Frankfurt (EU). Legal basis: Art. 6(1)(f) GDPR (secure, stable operation).'] },
      { h: '3. Our own visitor statistics', p: ['For simple statistics we store, per page view, the page, language, device type, referring site, campaign parameters and country, region and city (derived from the IP address by our host). The IP address itself is not stored; visitors are counted with a value that changes daily and cannot be traced back. Legal basis: Art. 6(1)(f) GDPR.'] },
      { h: '4. Enquiry forms', p: ['When you send a form we process your name, phone number, optional email, country of residence, the treatment and period you are interested in, your message, optional health details (e.g. height, weight, BMI, hair analysis) and any photos or reports you upload. We use them to answer your enquiry, obtain a doctor’s preliminary assessment and organise your treatment.', 'We process health data only with your explicit consent given in the form (Art. 9(2)(a) GDPR), which you can withdraw at any time for the future. Otherwise the legal basis is Art. 6(1)(b) GDPR (steps prior to a contract). Uploaded files are not public and can only be accessed by our team.', 'If you also agree to receive information and offers, we use your contact details for that purpose (Art. 6(1)(a) GDPR); you can withdraw this consent at any time.'] },
      { h: '5. Sharing with partner hospitals and doctors', p: ['For the medical assessment and planning we share the necessary details with the partner hospital and the treating doctor in Türkiye.'] },
      { h: '6. WhatsApp and live chat', p: ['The WhatsApp buttons and the live chat take you to WhatsApp (WhatsApp Ireland Ltd. / Meta), whose privacy terms then apply; we receive the content of your messages once you write to us. Legal basis: Art. 6(1)(b) and (f) GDPR.'] },
      { h: '7. Meta lead forms', p: ['If you fill in an enquiry form in a Facebook or Instagram ad, Meta passes your details to us and we import them into our customer system via Google Sheets. Purpose and legal basis as in section 4.'] },
      { h: '8. Analytics and marketing services', p: ['We use Google Tag Manager, Google Analytics 4 and Google Ads (Google Ireland Ltd. / Google LLC) and the Meta Pixel (Meta Platforms Ireland Ltd.) to analyse visits and measure how our ads perform, e.g. whether an ad led to an enquiry. These services use cookies or identifiers and receive usage data.', 'For visitors from the EU, EEA, UK and Switzerland, Google analytics and advertising cookies are only used after you consent in the cookie notice (Art. 6(1)(a) GDPR). The Meta Pixel loads on every page. You can change your choice at any time via “Cookie settings” in the footer. See our Cookie Policy for details.'] },
      { h: '9. Transfers outside the EU', p: ['Our company is based in Türkiye, for which there is no EU adequacy decision; your enquiry data is transferred there because it is necessary to handle your enquiry and carry out the treatment, or on the basis of your explicit consent (Art. 49(1)(a) and (b) GDPR). Google, Meta and Vercel may process data in the USA; they are certified under the EU-US Data Privacy Framework, with EU standard contractual clauses as an additional safeguard.'] },
      { h: '10. Retention', p: ['We keep enquiry data as long as needed for your enquiry and any treatment and delete it afterwards unless statutory retention obligations apply or you withdraw your consent.'] },
      { h: '11. Your rights', p: ['You have the right of access, rectification, erasure, restriction of processing, data portability and objection (Art. 15–21 GDPR) and may withdraw any consent at any time. You may also complain to a data protection supervisory authority, in particular in the country where you live.', `Please write to ${mail}.`] },
      { h: '12. Security', p: ['Data is transmitted encrypted (HTTPS). Access to enquiries is limited to authorised staff with personal logins.'] },
    ],
    es: ({ who, mail, euRep }) => [
      { p: ['Esta política explica qué datos personales tratamos cuando utiliza nuestro sitio web o nos envía una solicitud, y qué derechos tiene conforme al Reglamento General de Protección de Datos (RGPD).'] },
      { h: '1. Responsable del tratamiento', lines: who },
      ...(euRep ? [{ h: 'Representante en la UE (art. 27 RGPD)', lines: euRep }] : []),
      { h: '2. Alojamiento y servidores', p: ['El sitio web funciona en Vercel Inc. (EE. UU.). Al solicitar una página, Vercel trata datos técnicamente necesarios como la dirección IP, la fecha y la hora, la página solicitada y el tipo de navegador para entregar la página y protegerla frente a ataques. Nuestra base de datos y los archivos subidos se almacenan en Supabase en Fráncfort (UE). Base jurídica: art. 6.1.f RGPD (funcionamiento seguro y estable).'] },
      { h: '3. Nuestras propias estadísticas de visitas', p: ['Para estadísticas sencillas guardamos, por cada página vista, la página, el idioma, el tipo de dispositivo, el sitio de procedencia, los parámetros de campaña y el país, la región y la ciudad (derivados de la dirección IP por nuestro proveedor de alojamiento). La dirección IP en sí no se guarda; los visitantes se cuentan con un valor que cambia cada día y que no permite identificarlos. Base jurídica: art. 6.1.f RGPD.'] },
      { h: '4. Formularios de solicitud', p: ['Cuando envía un formulario tratamos su nombre, su número de teléfono, su correo electrónico opcional, su país de residencia, el tratamiento y el periodo que le interesan, su mensaje, datos de salud opcionales (p. ej. altura, peso, IMC, análisis capilar) y las fotos o informes que suba. Los utilizamos para responder a su solicitud, obtener una valoración médica previa y organizar su tratamiento.', 'Tratamos los datos de salud solo con su consentimiento explícito otorgado en el formulario (art. 9.2.a RGPD), que puede retirar en cualquier momento con efectos para el futuro. Por lo demás, la base jurídica es el art. 6.1.b RGPD (medidas precontractuales). Los archivos subidos no son públicos y solo nuestro equipo puede acceder a ellos.', 'Si además acepta recibir información y ofertas, utilizamos sus datos de contacto para ese fin (art. 6.1.a RGPD); puede retirar este consentimiento en cualquier momento.'] },
      { h: '5. Comunicación a hospitales y médicos colaboradores', p: ['Para la valoración médica y la planificación comunicamos los datos necesarios al hospital colaborador y al médico responsable en Turquía.'] },
      { h: '6. WhatsApp y chat en directo', p: ['Los botones de WhatsApp y el chat en directo le llevan a WhatsApp (WhatsApp Ireland Ltd. / Meta), cuyas condiciones de privacidad se aplican entonces; recibimos el contenido de sus mensajes cuando nos escribe. Base jurídica: art. 6.1.b y 6.1.f RGPD.'] },
      { h: '7. Formularios de contacto de Meta', p: ['Si rellena un formulario de solicitud en un anuncio de Facebook o Instagram, Meta nos transmite sus datos y los importamos a nuestro sistema de clientes a través de Google Sheets. Finalidad y base jurídica como en el apartado 4.'] },
      { h: '8. Servicios de análisis y marketing', p: ['Utilizamos Google Tag Manager, Google Analytics 4 y Google Ads (Google Ireland Ltd. / Google LLC) y el Meta Pixel (Meta Platforms Ireland Ltd.) para analizar las visitas y medir el rendimiento de nuestros anuncios, p. ej. si un anuncio dio lugar a una solicitud. Estos servicios utilizan cookies o identificadores y reciben datos de uso.', 'Para los visitantes de la UE, el EEE, el Reino Unido y Suiza, las cookies de análisis y publicidad de Google solo se utilizan después de que usted dé su consentimiento en el aviso de cookies (art. 6.1.a RGPD). El Meta Pixel se carga en todas las páginas. Puede cambiar su elección en cualquier momento mediante «Configuración de cookies» en el pie de página. Encontrará más detalles en nuestra Política de cookies.'] },
      { h: '9. Transferencias fuera de la UE', p: ['Nuestra empresa tiene su sede en Turquía, país para el que no existe una decisión de adecuación de la UE; sus datos de solicitud se transfieren allí porque es necesario para gestionar su solicitud y realizar el tratamiento, o con base en su consentimiento explícito (art. 49.1.a y 49.1.b RGPD). Google, Meta y Vercel pueden tratar datos en EE. UU.; están certificados conforme al Marco de Privacidad de Datos UE-EE. UU., con cláusulas contractuales tipo de la UE como garantía adicional.'] },
      { h: '10. Conservación', p: ['Conservamos los datos de solicitud mientras sean necesarios para su solicitud y un posible tratamiento, y después los eliminamos, salvo que existan obligaciones legales de conservación o que usted retire su consentimiento.'] },
      { h: '11. Sus derechos', p: ['Tiene derecho de acceso, rectificación, supresión, limitación del tratamiento, portabilidad de los datos y oposición (arts. 15–21 RGPD) y puede retirar cualquier consentimiento en cualquier momento. También puede presentar una reclamación ante una autoridad de control de protección de datos, en particular la del país donde reside (en España, la Agencia Española de Protección de Datos, AEPD).', `Escríbanos a ${mail}.`] },
      { h: '12. Seguridad', p: ['Los datos se transmiten cifrados (HTTPS). El acceso a las solicitudes está limitado al personal autorizado con accesos personales.'] },
    ],
  },

  cookies: {
    de: () => [
      { p: ['Cookies sind kleine Textdateien, die Ihr Browser speichert; ähnlich funktioniert der lokale Speicher („Local Storage“). Wir verwenden nur wenige notwendige Einträge selbst. Analyse- und Werbedienste setzen weitere Cookies, wie unten beschrieben.'] },
      { h: 'Einwilligung', p: ['Besuchern aus der EU, dem EWR, dem Vereinigten Königreich und der Schweiz zeigen wir einen Cookie-Hinweis. Google-Analyse- und Werbe-Cookies werden erst nach Ihrer Zustimmung gesetzt. In anderen Ländern sind sie standardmäßig aktiv und können abgelehnt werden. Der Meta Pixel wird beim Aufruf jeder Seite geladen. Ihre Auswahl können Sie jederzeit über „Cookie-Einstellungen“ im Fußbereich ändern oder in Ihrem Browser alle Cookies löschen.'] },
      { h: 'Übersicht', table: { head: ['Name', 'Anbieter', 'Zweck', 'Dauer', 'Art'], rows: COOKIE_ROWS.de } },
      { h: 'Mitarbeiter-Login', p: ['Im geschützten Verwaltungsbereich setzt unser Datenbankanbieter Supabase Anmelde-Cookies; diese betreffen nur unsere Mitarbeitenden.'] },
      { h: 'Weitere Informationen', p: ['Mehr zur Verarbeitung Ihrer Daten finden Sie in unserer Datenschutzerklärung.'] },
    ],
    tr: () => [
      { p: ['Çerezler, tarayıcınızın kaydettiği küçük metin dosyalarıdır; yerel depolama (Local Storage) da benzer şekilde çalışır. Biz yalnızca birkaç zorunlu kayıt kullanırız. Ölçüm ve reklam hizmetleri aşağıda açıklanan ek çerezleri kullanır.'] },
      { h: 'Onay', p: ['AB, AEA, Birleşik Krallık ve İsviçre’den gelen ziyaretçilere çerez bildirimi gösterilir; Google ölçüm ve reklam çerezleri ancak onay verildikten sonra kullanılır. Diğer ülkelerde varsayılan olarak açıktır ve reddedilebilir. Meta Pixel her sayfada yüklenir. Tercihinizi altbilgideki “Çerez ayarları” bağlantısından istediğiniz zaman değiştirebilir veya tarayıcınızdan tüm çerezleri silebilirsiniz.'] },
      { h: 'Kullanılan çerezler', table: { head: ['Ad', 'Sağlayıcı', 'Amaç', 'Süre', 'Tür'], rows: COOKIE_ROWS.tr } },
      { h: 'Çalışan girişi', p: ['Yalnızca çalışanlarımızın kullandığı yönetim panelinde veritabanı sağlayıcımız Supabase oturum çerezleri kullanır.'] },
      { h: 'Daha fazla bilgi', p: ['Verilerinizin işlenmesine ilişkin ayrıntılar Gizlilik Politikası ve KVKK Aydınlatma Metnimizdedir.'] },
    ],
    en: () => [
      { p: ['Cookies are small text files stored by your browser; local storage works in a similar way. We only use a few necessary entries ourselves. Analytics and advertising services use further cookies as described below.'] },
      { h: 'Consent', p: ['Visitors from the EU, EEA, UK and Switzerland see a cookie notice; Google analytics and advertising cookies are only used after you agree. In other countries they are on by default and can be declined. The Meta Pixel loads on every page. You can change your choice at any time via “Cookie settings” in the footer or delete all cookies in your browser.'] },
      { h: 'Cookies we use', table: { head: ['Name', 'Provider', 'Purpose', 'Duration', 'Type'], rows: COOKIE_ROWS.en } },
      { h: 'Staff login', p: ['In the protected admin area our database provider Supabase sets sign-in cookies; these only concern our staff.'] },
      { h: 'More information', p: ['See our Privacy Policy for details on how we process your data.'] },
    ],
    es: () => [
      { p: ['Las cookies son pequeños archivos de texto que guarda su navegador; el almacenamiento local funciona de forma similar. Nosotros solo utilizamos unas pocas entradas necesarias. Los servicios de análisis y publicidad utilizan otras cookies, tal como se describe a continuación.'] },
      { h: 'Consentimiento', p: ['Los visitantes de la UE, el EEE, el Reino Unido y Suiza ven un aviso de cookies; las cookies de análisis y publicidad de Google solo se utilizan después de que usted las acepte. En otros países están activadas por defecto y pueden rechazarse. El Meta Pixel se carga en todas las páginas. Puede cambiar su elección en cualquier momento mediante «Configuración de cookies» en el pie de página o borrar todas las cookies en su navegador.'] },
      { h: 'Cookies que utilizamos', table: { head: ['Nombre', 'Proveedor', 'Finalidad', 'Duración', 'Tipo'], rows: COOKIE_ROWS.es } },
      { h: 'Acceso del personal', p: ['En el área de administración protegida, nuestro proveedor de base de datos Supabase instala cookies de inicio de sesión; solo afectan a nuestro personal.'] },
      { h: 'Más información', p: ['Encontrará los detalles sobre cómo tratamos sus datos en nuestra Política de privacidad.'] },
    ],
  },
};
