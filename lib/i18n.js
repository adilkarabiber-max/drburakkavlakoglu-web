// Site dictionary (TR / EN / DE). Prof. Dr. Burak Kavlakoğlu – obesity, metabolic and oncological surgery.
// No prices, no invented figures. Medical content must be approved by the doctor.
import { tx, withExtra } from '@/lib/tx';
export const LOCALES = ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'];
export const DEFAULT_LOCALE = 'tr';
export const CONSENT_VERSION = '2026-11-v1';

export function isLocale(value) {
  return LOCALES.includes(value);
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.drburakkavlakoglu.com').replace(/\/$/, '');
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || '';
export const DOCTOR = 'Prof. Dr. Burak Kavlakoğlu';

export const CATEGORY_KEYS = ['bariatric', 'metabolic', 'oncologic'];

const tr = {
  langName: 'Türkçe',
  meta: {
    title: 'Prof. Dr. Burak Kavlakoğlu – Obezite, Metabolik ve Onkolojik Cerrahi',
    description: 'Prof. Dr. Burak Kavlakoğlu: tüp mide, gastrik bypass, mini gastrik bypass, mide balonu, metabolik ve diyabet cerrahisi, mide ve pankreas kanseri cerrahisi. Şişli / İstanbul.',
  },
  nav: { cta: 'Danışmanlık formu' },
  treatments: {
    bariatric: { n: 'Obezite Cerrahisi', d: 'Tüp mide, gastrik bypass, mini gastrik bypass, mide balonu, endoskopik sleeve ve Bariclip.' },
    metabolic: { n: 'Metabolik Cerrahi', d: 'Tip 2 diyabet ve metabolik hastalıkların cerrahi tedavisi; transit bipartisyon.' },
    oncologic: { n: 'Onkolojik Cerrahi', d: 'Mide, pankreas, kolon ve meme kanserinde cerrahi tedavi ve erken teşhis.' },
  },
  certs: [],
  faq: {
    h: 'Sık sorulan sorular',
    items: [
      ['Bariatrik cerrahi sonrası egzersize ne zaman başlayabilirim?', 'Hastanedeyken kısa ve kolay yürüyüşler yapılır; hafif fiziksel aktiviteye genellikle ilk birkaç gün içinde başlanabilir. Egzersizin zamanlaması ve yoğunluğu, iyileşme sürecinize ve geçirdiğiniz ameliyatın türüne bağlıdır. Size özel planı cerrahınız belirler.'],
      ['Zayıfladıktan sonra estetik ameliyat olmam gerekecek mi?', 'Belirgin kilo kaybı bazı bölgelerde gevşek veya fazla deriye yol açabilir; bu bazı kişilerde rahatsızlık veya hijyen sorunlarına neden olur. Böyle durumlarda vücut şekillendirme ameliyatları düşünülebilir. Ancak herkesin buna ihtiyacı olmaz; kararı kişisel durumunuz ve tercihiniz belirler.'],
      ['Egzersiz stres ve iştah kontrolü için de önemli mi?', 'Evet. Düzenli egzersiz stresi azaltmaya, iştahı ve porsiyonları yönetmeye ve kalori harcamaya yardımcı olur. Ameliyat sonrası kilo kaybı öncelikle ameliyata ve beslenme değişikliğine bağlıdır; egzersiz bunun değerli bir tamamlayıcısıdır.'],
      ['Kilo verme ameliyatından sonra yeniden kilo almak mümkün mü?', 'Mümkündür, ancak çoğu kişi için kaçınılmaz değildir. Ameliyat tek başına bir çözüm değil, bir araçtır. Uzun vadeli başarı; beslenme kurallarına uymaya, düzenli fiziksel aktiviteye ve düzenli takibe bağlıdır.'],
      ['Ameliyattan önce diyet yapmam gerekecek mi?', 'Birçok obezite cerrahı ameliyattan önce genellikle 2–3 haftalık özel bir diyet önerir. Amaç karaciğeri küçültmek ve karın içindeki yağı azaltarak ameliyatı daha güvenli hale getirmektir. Bu dönem aynı zamanda ameliyat sonrası beslenmeye hazırlıktır.'],
      ['Kilo verme ameliyatından sonra ne zaman hamile kalabilirim?', 'Gebelik için genellikle 12–18 ay beklenmesi önerilir. Bu süre vücudun iyileşmesine ve kilonun dengelenmesine olanak tanır. Planınızı mutlaka cerrahınız ve kadın doğum uzmanınızla birlikte yapın.'],
      ['Ameliyattan sonra ne kadar süre işten uzak kalmam gerekir?', 'Ameliyatın türüne, iyileşmenize ve işinizin fiziksel yüküne göre değişir. Bazı hastalar 1–2 hafta içinde işe dönebilir; ağır fiziksel iş yapanlarda bu süre uzayabilir.'],
      ['Ameliyattan sonra saçlarım dökülecek mi?', 'Ameliyat sonrası saç dökülmesi nispeten sık görülür ve genellikle geçicidir; çoğunlukla 3. ile 6. aylar arasında olur. Yeterli protein, vitamin ve mineral almak saçın yeniden uzamasını destekler.'],
      ['Ameliyattan sonra bazı ilaçlarımı bırakabilir miyim?', 'Tip 2 diyabet, yüksek tansiyon veya uyku apnesi gibi hastalıklar ameliyattan sonra iyileşebilir; bu nedenle ilaç ihtiyacı değişebilir. İlaçlarınızı kendi başınıza bırakmayın; doz değişikliklerini mutlaka doktorunuz yapmalıdır.'],
      ['Ameliyattan sonra vitamin almam gerekecek mi?', 'Evet, çoğu hastada vitamin ve mineral desteği gerekir. Genellikle uzun süreli bir multivitamin, gerektiğinde demir, kalsiyum ve D vitamini önerilir. Düzeyler düzenli kan tahlilleriyle izlenir.'],
      ['Kilo verme ameliyatı alkol sorunu riskini artırır mı?', 'Ameliyat doğrudan alkol bağımlılığına yol açmaz; ancak özellikle gastrik bypass sonrası bazı kişilerde alkolle ilgili sorun riskinin arttığına dair kanıtlar vardır. Hızlı kilo verme döneminde alkolden uzak durun, sonrasında da az miktarın bile daha güçlü etki edebileceğini unutmayın; alkol aldıktan sonra araç kullanmayın.'],
      ['Ameliyatın riski obezitenin riskinden fazla mı?', 'Ağır obezitesi olan kişilerde, deneyimli ekiplerce yapılan obezite cerrahisinin riski genellikle obeziteye bağlı hastalıkların riskinden düşüktür. Yine de her ameliyatın riskleri vardır; karar, kişisel sağlık durumunuzun kapsamlı değerlendirmesine dayanmalıdır.'],
    ],
  },
  footer: {
    facil: 'Bu sitedeki bilgiler genel bilgilendirme amaçlıdır; muayene ve tıbbi tavsiyenin yerini tutmaz.',
  },
  form: {
    eyebrow: 'Danışmanlık formu', h: 'Prof. Dr. Burak Kavlakoğlu’na danışın',
    s: 'Formu doldurun; ekibimiz sizi arayarak randevu ve sonraki adımlar hakkında bilgi versin. Bağlayıcı değildir.',
    why: ['Sorularınız hekime iletilir', 'Size dönüş yapılır, randevu planlanır', 'Bilgileriniz gizli tutulur'],
    step: 'Adım', stepNames: ['Konu', 'Detaylar', 'İletişim'],
    q1: 'Hangi konuda danışmak istiyorsunuz?', q1b: 'Daha detaylı:',
    subs: {
      bariatric: ['Tüp mide', 'Gastrik bypass', 'Mini gastrik bypass', 'Mide balonu', 'Endoskopik sleeve', 'Bariclip', 'Revizyon', 'Henüz bilmiyorum'],
      metabolic: ['Tip 2 diyabet', 'Transit bipartisyon', 'Metabolik cerrahi', 'Henüz bilmiyorum'],
      oncologic: ['Mide kanseri', 'Pankreas kanseri', 'Kolon kanseri', 'Meme kanseri', 'İkinci görüş'],
    },
    q2: 'Hekim için birkaç bilgi', height: 'Boy (cm)', weight: 'Kilo (kg)',
    comorb: 'Mevcut hastalıklar (isteğe bağlı)', comorbs: ['Tip 2 diyabet', 'Yüksek tansiyon', 'Uyku apnesi', 'Reflü', 'Eklem ağrıları', 'Yok'],
    otherQ: 'Kısaca durumunuz veya sorunuz',
    when: 'Ne zaman görüşmek istersiniz?', whens: ['En kısa sürede', '1 ay içinde', '1–3 ay', 'Esnek'],
    photosNote: 'Rapor ve tetkiklerinizi başvurudan sonra WhatsApp veya e-posta ile iletebilirsiniz.',
    q3: 'Size nasıl ulaşalım?', name: 'Ad Soyad', tel: 'Telefon / WhatsApp', cc: 'Ülke kodu', countrySearch: 'Ülke ara…',
    ccHint: 'Ülke kodu dilinize göre otomatik seçildi – gerekirse değiştirin.',
    wa: 'WhatsApp üzerinden ulaşılabilirim', mail: 'E-posta (isteğe bağlı)',
    consent: 'Aydınlatma metnini okudum; sağlık verilerimin talebimin değerlendirilmesi amacıyla işlenmesine açık rıza veriyorum (KVKK md. 6). Rızamı istediğim zaman geri alabilirim.',
    back: 'Geri', next: 'Devam', send: 'Gönder', sending: 'Gönderiliyor …', secure: 'SSL ile şifreli · Üçüncü kişilerle paylaşılmaz',
    doneH: 'Teşekkürler!', doneS: 'Talebiniz bize ulaştı. En kısa sürede sizinle iletişime geçeceğiz.',
    errName: 'Lütfen adınızı girin.', errTel: 'Lütfen telefon numaranızı kontrol edin.', errConsent: 'Lütfen onay kutusunu işaretleyin.', errSend: 'Gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp’tan yazın.',
  },
  countries: { TR: 'Türkiye', DE: 'Almanya', GB: 'Birleşik Krallık', NL: 'Hollanda', AL: 'Arnavutluk', FR: 'Fransa' },
  inquiryPath: 'danismanlik-formu',
};

const en = {
  langName: 'English',
  meta: {
    title: 'Prof. Dr. Burak Kavlakoğlu – Obesity, Metabolic and Oncological Surgery',
    description: 'Prof. Dr. Burak Kavlakoğlu: gastric sleeve, gastric bypass, mini gastric bypass, gastric balloon, metabolic and diabetes surgery, stomach and pancreatic cancer surgery. Şişli, Istanbul.',
  },
  nav: { cta: 'Consultation form' },
  treatments: {
    bariatric: { n: 'Obesity Surgery', d: 'Gastric sleeve, gastric bypass, mini gastric bypass, gastric balloon, endoscopic sleeve and Bariclip.' },
    metabolic: { n: 'Metabolic Surgery', d: 'Surgical treatment of type 2 diabetes and metabolic disease; transit bipartition.' },
    oncologic: { n: 'Surgical Oncology', d: 'Surgery and early diagnosis in stomach, pancreatic, colon and breast cancer.' },
  },
  certs: [],
  faq: {
    h: 'Frequently asked questions',
    items: [
      ['When can I start exercising after bariatric surgery?', 'You will take short, easy walks while still in hospital, and light activity can usually begin within the first few days. Timing and intensity depend on your recovery and the type of surgery. Your surgeon will give you a personal plan.'],
      ['Will I need plastic surgery after losing weight?', 'Major weight loss can leave loose or excess skin, which causes discomfort or hygiene problems for some people. Body contouring may then be considered. Not everyone needs or wants it; the decision depends on your situation and preferences.'],
      ['Is exercise also important for stress and appetite control?', 'Yes. Regular exercise helps reduce stress, manage appetite and portion sizes, and burn calories. Weight loss after surgery depends mainly on the operation and dietary change; exercise is a valuable addition.'],
      ['Is it possible to regain weight after surgery?', 'It is possible, but not inevitable for most people. Surgery is a tool, not a cure on its own. Long-term success depends on following the nutrition rules, regular physical activity and regular follow-up.'],
      ['Will I need to diet before surgery?', 'Many bariatric surgeons recommend a special diet for 2–3 weeks before surgery. It shrinks the liver and reduces abdominal fat so the operation is safer, and it prepares you for eating after surgery.'],
      ['When can I get pregnant after weight-loss surgery?', 'Waiting 12–18 months is usually recommended so your body can heal and your weight can stabilise. Plan this together with your surgeon and your gynaecologist.'],
      ['How long will I be off work?', 'It depends on the operation, your recovery and how physical your job is. Some patients return within 1–2 weeks; heavy physical work may need longer.'],
      ['Will my hair fall out after surgery?', 'Hair loss after surgery is relatively common and usually temporary, typically between months 3 and 6. Enough protein, vitamins and minerals support regrowth.'],
      ['Can I stop some of my medicines after surgery?', 'Conditions such as type 2 diabetes, high blood pressure or sleep apnoea may improve, so medication needs can change. Do not stop medicines yourself; dose changes must be made by your doctor.'],
      ['Will I need vitamins after surgery?', 'Yes, most patients need vitamin and mineral supplements: usually a long-term multivitamin and, if needed, iron, calcium and vitamin D. Levels are monitored with regular blood tests.'],
      ['Does weight-loss surgery increase the risk of alcohol problems?', 'Surgery does not directly cause alcohol dependence, but there is evidence that the risk of alcohol-related problems rises in some people, especially after gastric bypass. Avoid alcohol during rapid weight loss, remember that even small amounts can have a stronger effect, and never drive after drinking.'],
      ['Is surgery riskier than obesity itself?', 'For people with severe obesity, bariatric surgery performed by experienced teams generally carries a lower risk than the diseases linked to obesity. Every operation has risks, so the decision should rest on a thorough review of your health.'],
    ],
  },
  footer: {
    facil: 'The information on this site is general and does not replace an examination or medical advice.',
  },
  form: {
    eyebrow: 'Consultation form', h: 'Consult Prof. Dr. Burak Kavlakoğlu',
    s: 'Fill in the form and our team will call you about an appointment and the next steps. Non-binding.',
    why: ['Your questions are passed to the doctor', 'We call you back and plan an appointment', 'Your details stay confidential'],
    step: 'Step', stepNames: ['Topic', 'Details', 'Contact'],
    q1: 'What would you like to discuss?', q1b: 'More specifically:',
    subs: {
      bariatric: ['Gastric sleeve', 'Gastric bypass', 'Mini gastric bypass', 'Gastric balloon', 'Endoscopic sleeve', 'Bariclip', 'Revision', 'Not sure yet'],
      metabolic: ['Type 2 diabetes', 'Transit bipartition', 'Metabolic surgery', 'Not sure yet'],
      oncologic: ['Stomach cancer', 'Pancreatic cancer', 'Colon cancer', 'Breast cancer', 'Second opinion'],
    },
    q2: 'A few details for the doctor', height: 'Height (cm)', weight: 'Weight (kg)',
    comorb: 'Existing conditions (optional)', comorbs: ['Type 2 diabetes', 'High blood pressure', 'Sleep apnoea', 'Reflux', 'Joint pain', 'None'],
    otherQ: 'Your situation or question in brief',
    when: 'When would you like to talk?', whens: ['As soon as possible', 'Within 1 month', 'In 1–3 months', 'Flexible'],
    photosNote: 'After your enquiry you can send reports and test results via WhatsApp or email.',
    q3: 'How can we reach you?', name: 'Full name', tel: 'Phone / WhatsApp', cc: 'Country code', countrySearch: 'Search country…',
    ccHint: 'Country code pre-selected from your language – change it if needed.',
    wa: 'Reachable on WhatsApp', mail: 'Email (optional)',
    consent: 'I have read the privacy notice and consent to my health data being processed to handle my enquiry. I can withdraw my consent at any time.',
    back: 'Back', next: 'Continue', send: 'Send', sending: 'Sending …', secure: 'SSL encrypted · Never shared with third parties',
    doneH: 'Thank you!', doneS: 'We have received your enquiry and will contact you shortly.',
    errName: 'Please enter your name.', errTel: 'Please check your phone number.', errConsent: 'Please tick the consent box.', errSend: 'Sending failed. Please try again or message us on WhatsApp.',
  },
  countries: { TR: 'Türkiye', DE: 'Germany', GB: 'United Kingdom', NL: 'Netherlands', AL: 'Albania', FR: 'France' },
  inquiryPath: 'consultation',
};

const de = {
  langName: 'Deutsch',
  meta: {
    title: 'Prof. Dr. Burak Kavlakoğlu – Adipositas-, Metabolische und Onkologische Chirurgie',
    description: 'Prof. Dr. Burak Kavlakoğlu: Schlauchmagen, Magenbypass, Mini-Bypass, Magenballon, metabolische und Diabetes-Chirurgie, Chirurgie bei Magen- und Bauchspeicheldrüsenkrebs. Şişli, Istanbul.',
  },
  nav: { cta: 'Beratungsformular' },
  treatments: {
    bariatric: { n: 'Adipositaschirurgie', d: 'Schlauchmagen, Magenbypass, Mini-Bypass, Magenballon, endoskopischer Sleeve und Bariclip.' },
    metabolic: { n: 'Metabolische Chirurgie', d: 'Chirurgische Behandlung von Typ-2-Diabetes und Stoffwechselerkrankungen; Transit-Bipartition.' },
    oncologic: { n: 'Onkologische Chirurgie', d: 'Operation und Früherkennung bei Magen-, Bauchspeicheldrüsen-, Darm- und Brustkrebs.' },
  },
  certs: [],
  faq: {
    h: 'Häufige Fragen',
    items: [
      ['Wann kann ich nach der Operation wieder Sport treiben?', 'Schon im Krankenhaus machen Sie kurze, leichte Spaziergänge; leichte Aktivität ist meist in den ersten Tagen möglich. Zeitpunkt und Intensität hängen von Ihrer Genesung und dem Eingriff ab. Ihren persönlichen Plan legt Ihr Chirurg fest.'],
      ['Brauche ich nach dem Abnehmen eine Schönheitsoperation?', 'Starker Gewichtsverlust kann zu schlaffer oder überschüssiger Haut führen, die manche Menschen stört oder hygienische Probleme verursacht. Dann kann eine Körperstraffung infrage kommen. Nicht jeder braucht oder möchte das; die Entscheidung hängt von Ihrer Situation ab.'],
      ['Ist Bewegung auch für Stress und Appetit wichtig?', 'Ja. Regelmäßige Bewegung hilft, Stress abzubauen, Appetit und Portionen zu steuern und Kalorien zu verbrauchen. Der Gewichtsverlust nach der OP beruht vor allem auf dem Eingriff und der Ernährungsumstellung; Bewegung ergänzt das sinnvoll.'],
      ['Kann ich nach der Operation wieder zunehmen?', 'Das ist möglich, aber für die meisten nicht unvermeidlich. Die Operation ist ein Werkzeug, keine Lösung für sich allein. Langfristiger Erfolg hängt von Ernährungsregeln, regelmäßiger Bewegung und Nachsorge ab.'],
      ['Muss ich vor der Operation eine Diät machen?', 'Viele Adipositaschirurgen empfehlen 2–3 Wochen vor der OP eine spezielle Diät. Sie verkleinert die Leber und reduziert das Bauchfett, damit der Eingriff sicherer wird, und bereitet auf die Ernährung danach vor.'],
      ['Wann kann ich nach der Operation schwanger werden?', 'Meist wird empfohlen, 12–18 Monate zu warten, damit der Körper heilen und das Gewicht sich stabilisieren kann. Planen Sie dies gemeinsam mit Ihrem Chirurgen und Ihrer Frauenärztin.'],
      ['Wie lange falle ich bei der Arbeit aus?', 'Das hängt vom Eingriff, Ihrer Genesung und der körperlichen Belastung Ihrer Arbeit ab. Manche arbeiten nach 1–2 Wochen wieder; bei schwerer körperlicher Arbeit kann es länger dauern.'],
      ['Fallen mir nach der Operation die Haare aus?', 'Haarausfall nach der OP ist relativ häufig und meist vorübergehend, typischerweise zwischen dem 3. und 6. Monat. Ausreichend Eiweiß, Vitamine und Mineralstoffe unterstützen das Nachwachsen.'],
      ['Kann ich nach der Operation Medikamente absetzen?', 'Typ-2-Diabetes, Bluthochdruck oder Schlafapnoe können sich bessern, sodass sich der Medikamentenbedarf ändert. Setzen Sie Medikamente nicht selbst ab; Dosisänderungen nimmt Ihr Arzt vor.'],
      ['Muss ich nach der Operation Vitamine nehmen?', 'Ja, die meisten Patienten brauchen Vitamin- und Mineralstoffpräparate: meist dauerhaft ein Multivitamin und bei Bedarf Eisen, Kalzium und Vitamin D. Die Werte werden regelmäßig im Blut kontrolliert.'],
      ['Erhöht die Operation das Risiko für Alkoholprobleme?', 'Die OP verursacht keine Alkoholabhängigkeit, aber es gibt Hinweise auf ein erhöhtes Risiko für alkoholbezogene Probleme bei manchen Menschen, besonders nach einem Magenbypass. Verzichten Sie in der Phase schneller Gewichtsabnahme auf Alkohol, bedenken Sie die stärkere Wirkung kleiner Mengen und fahren Sie nach Alkohol nie Auto.'],
      ['Ist die Operation riskanter als das Übergewicht?', 'Bei schwerer Adipositas ist das Risiko einer Operation durch erfahrene Teams in der Regel geringer als das Risiko der Folgeerkrankungen. Jede Operation hat Risiken; die Entscheidung sollte auf einer gründlichen Untersuchung beruhen.'],
    ],
  },
  footer: {
    facil: 'Die Informationen auf dieser Website sind allgemeiner Natur und ersetzen keine ärztliche Untersuchung oder Beratung.',
  },
  form: {
    eyebrow: 'Beratungsformular', h: 'Prof. Dr. Burak Kavlakoğlu fragen',
    s: 'Füllen Sie das Formular aus – unser Team ruft Sie an und bespricht Termin und nächste Schritte. Unverbindlich.',
    why: ['Ihre Fragen gehen an den Arzt', 'Wir rufen zurück und planen einen Termin', 'Ihre Angaben bleiben vertraulich'],
    step: 'Schritt', stepNames: ['Thema', 'Details', 'Kontakt'],
    q1: 'Worum geht es?', q1b: 'Genauer:',
    subs: {
      bariatric: ['Schlauchmagen', 'Magenbypass', 'Mini-Bypass', 'Magenballon', 'Endoskopischer Sleeve', 'Bariclip', 'Revision', 'Weiß ich noch nicht'],
      metabolic: ['Typ-2-Diabetes', 'Transit-Bipartition', 'Metabolische Chirurgie', 'Weiß ich noch nicht'],
      oncologic: ['Magenkrebs', 'Bauchspeicheldrüsenkrebs', 'Darmkrebs', 'Brustkrebs', 'Zweitmeinung'],
    },
    q2: 'Einige Angaben für den Arzt', height: 'Größe (cm)', weight: 'Gewicht (kg)',
    comorb: 'Vorerkrankungen (optional)', comorbs: ['Typ-2-Diabetes', 'Bluthochdruck', 'Schlafapnoe', 'Reflux', 'Gelenkschmerzen', 'Keine'],
    otherQ: 'Ihre Situation oder Frage in Kürze',
    when: 'Wann möchten Sie sprechen?', whens: ['So bald wie möglich', 'Innerhalb 1 Monat', 'In 1–3 Monaten', 'Flexibel'],
    photosNote: 'Befunde und Untersuchungsergebnisse können Sie nach der Anfrage per WhatsApp oder E-Mail senden.',
    q3: 'Wie erreichen wir Sie?', name: 'Vor- und Nachname', tel: 'Telefon / WhatsApp', cc: 'Ländervorwahl', countrySearch: 'Land suchen…',
    ccHint: 'Vorwahl nach Ihrer Sprache vorausgewählt – bei Bedarf ändern.',
    wa: 'Per WhatsApp erreichbar', mail: 'E-Mail (optional)',
    consent: 'Ich habe die Datenschutzhinweise gelesen und willige in die Verarbeitung meiner Gesundheitsdaten zur Bearbeitung meiner Anfrage ein (Art. 9 DSGVO). Ich kann die Einwilligung jederzeit widerrufen.',
    back: 'Zurück', next: 'Weiter', send: 'Absenden', sending: 'Wird gesendet …', secure: 'SSL-verschlüsselt · Keine Weitergabe an Dritte',
    doneH: 'Vielen Dank!', doneS: 'Ihre Anfrage ist eingegangen. Wir melden uns in Kürze bei Ihnen.',
    errName: 'Bitte geben Sie Ihren Namen ein.', errTel: 'Bitte prüfen Sie Ihre Telefonnummer.', errConsent: 'Bitte bestätigen Sie die Einwilligung.', errSend: 'Senden fehlgeschlagen. Bitte erneut versuchen oder uns per WhatsApp schreiben.',
  },
  countries: { TR: 'Türkei', DE: 'Deutschland', GB: 'Vereinigtes Königreich', NL: 'Niederlande', AL: 'Albanien', FR: 'Frankreich' },
  inquiryPath: 'beratung',
};

const DICTS = { tr, en, de, sq: { ...tx(en, 'sq'), langName: 'Shqip', inquiryPath: en.inquiryPath }, fr: { ...tx(en, 'fr'), langName: 'Français', inquiryPath: en.inquiryPath }, ru: { ...tx(en, 'ru'), langName: 'Русский', inquiryPath: en.inquiryPath }, ar: { ...tx(en, 'ar'), langName: 'العربية', inquiryPath: en.inquiryPath } };

export function getDict(locale) {
  return DICTS[locale] || DICTS[DEFAULT_LOCALE];
}

// Phone country codes: main markets first, then all of Europe + USA + Russia
export const DIAL = {
  AF: '+93', AX: '+358', AL: '+355', DZ: '+213', AS: '+1', AD: '+376', AO: '+244', AI: '+1', AG: '+1', AR: '+54',
  AM: '+374', AW: '+297', AU: '+61', AT: '+43', AZ: '+994', BS: '+1', BH: '+973', BD: '+880', BB: '+1', BY: '+375',
  BE: '+32', BZ: '+501', BJ: '+229', BM: '+1', BT: '+975', BO: '+591', BQ: '+599', BA: '+387', BW: '+267', BR: '+55',
  IO: '+246', VG: '+1', BN: '+673', BG: '+359', BF: '+226', BI: '+257', CV: '+238', KH: '+855', CM: '+237', CA: '+1',
  KY: '+1', CF: '+236', TD: '+235', CL: '+56', CN: '+86', CX: '+61', CC: '+61', CO: '+57', KM: '+269', CG: '+242',
  CD: '+243', CK: '+682', CR: '+506', CI: '+225', HR: '+385', CU: '+53', CW: '+599', CY: '+357', CZ: '+420',
  DK: '+45', DJ: '+253', DM: '+1', DO: '+1', EC: '+593', EG: '+20', SV: '+503', GQ: '+240', ER: '+291', EE: '+372',
  SZ: '+268', ET: '+251', FK: '+500', FO: '+298', FJ: '+679', FI: '+358', FR: '+33', GF: '+594', PF: '+689',
  GA: '+241', GM: '+220', GE: '+995', DE: '+49', GH: '+233', GI: '+350', GR: '+30', GL: '+299', GD: '+1', GP: '+590',
  GU: '+1', GT: '+502', GG: '+44', GN: '+224', GW: '+245', GY: '+592', HT: '+509', VA: '+39', HN: '+504', HK: '+852',
  HU: '+36', IS: '+354', IN: '+91', ID: '+62', IR: '+98', IQ: '+964', IE: '+353', IM: '+44', IL: '+972', IT: '+39',
  JM: '+1', JP: '+81', JE: '+44', JO: '+962', KZ: '+7', KE: '+254', KI: '+686', KP: '+850', KR: '+82', XK: '+383',
  KW: '+965', KG: '+996', LA: '+856', LV: '+371', LB: '+961', LS: '+266', LR: '+231', LY: '+218', LI: '+423',
  LT: '+370', LU: '+352', MO: '+853', MG: '+261', MW: '+265', MY: '+60', MV: '+960', ML: '+223', MT: '+356',
  MH: '+692', MQ: '+596', MR: '+222', MU: '+230', YT: '+262', MX: '+52', FM: '+691', MD: '+373', MC: '+377',
  MN: '+976', ME: '+382', MS: '+1', MA: '+212', MZ: '+258', MM: '+95', NA: '+264', NR: '+674', NP: '+977', NL: '+31',
  NC: '+687', NZ: '+64', NI: '+505', NE: '+227', NG: '+234', NU: '+683', NF: '+672', MK: '+389', MP: '+1', NO: '+47',
  OM: '+968', PK: '+92', PW: '+680', PS: '+970', PA: '+507', PG: '+675', PY: '+595', PE: '+51', PH: '+63', PL: '+48',
  PT: '+351', PR: '+1', QA: '+974', RE: '+262', RO: '+40', RU: '+7', RW: '+250', BL: '+590', SH: '+290', KN: '+1',
  LC: '+1', MF: '+590', PM: '+508', VC: '+1', WS: '+685', SM: '+378', ST: '+239', SA: '+966', SN: '+221', RS: '+381',
  SC: '+248', SL: '+232', SG: '+65', SX: '+1', SK: '+421', SI: '+386', SB: '+677', SO: '+252', ZA: '+27', SS: '+211',
  ES: '+34', LK: '+94', SD: '+249', SR: '+597', SJ: '+47', SE: '+46', CH: '+41', SY: '+963', TW: '+886', TJ: '+992',
  TZ: '+255', TH: '+66', TL: '+670', TG: '+228', TK: '+690', TO: '+676', TT: '+1', TN: '+216', TR: '+90', TM: '+993',
  TC: '+1', TV: '+688', UG: '+256', UA: '+380', AE: '+971', GB: '+44', US: '+1', UY: '+598', UZ: '+998', VU: '+678',
  VE: '+58', VN: '+84', VI: '+1', WF: '+681', EH: '+212', YE: '+967', ZM: '+260', ZW: '+263',
};
// Countries shown on the site when nothing has been configured in the admin panel
// All countries are shown unless the admin panel narrows the list
export const DEFAULT_COUNTRIES = Object.keys(DIAL);
export const COUNTRY_TOP = ['TR', 'DE', 'AL', 'XK', 'GB', 'NL', 'FR', 'AT', 'CH'];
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
export const DEFAULT_COUNTRY = { tr: 'TR', en: 'GB', de: 'DE', sq: 'AL', fr: 'FR', ru: 'RU', ar: 'SA' };
