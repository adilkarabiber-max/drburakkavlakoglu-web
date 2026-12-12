// Treatment category pages: obesity, metabolic and oncological surgery.
// Source: drburakkavlakoglu.com (old site) and the doctor's biography. No prices. Must be approved by the doctor.
import { tx, withExtra } from '@/lib/tx';

export const TREATMENT_SLUGS = {
  bariatric: { tr: 'obezite-cerrahisi', en: 'obesity-surgery', de: 'adipositaschirurgie' },
  metabolic: { tr: 'metabolik-cerrahi', en: 'metabolic-surgery', de: 'metabolische-chirurgie' },
  oncologic: { tr: 'onkolojik-cerrahi', en: 'surgical-oncology', de: 'onkologische-chirurgie' },
};
Object.values(TREATMENT_SLUGS).forEach((m) => withExtra(m, { slug: true }));

export function treatmentHref(locale, key) {
  return `/${locale}/${TREATMENT_SLUGS[key][locale]}`;
}

export function treatmentKeyFromSlug(locale, slug) {
  return Object.keys(TREATMENT_SLUGS).find((k) => TREATMENT_SLUGS[k][locale] === slug) || null;
}

export const FACT_KEYS = ['anesthesia', 'duration', 'hospital', 'work', 'follow'];
export const FACT_ICONS = { anesthesia: 'pulse', duration: 'calendar', hospital: 'hospital', work: 'route', follow: 'stetho' };

// Shared labels
export const TL = {
  tr: {
    home: 'Ana sayfa',
    crumbs: 'Tedaviler',
    facts: { anesthesia: 'Anestezi / yöntem', duration: 'İşlem süresi', hospital: 'Hastanede kalış', work: 'Günlük hayata dönüş', follow: 'Takip' },
    factsNote: 'Süreler genel bilgilendirme amaçlıdır; size özel planı muayene ve tetkiklerden sonra hekiminiz belirler.',
    nav: { methods: 'Yöntemler', suit: 'Kimlere uygun', signs: 'Belirtiler', rec: 'Süreç ve sonuçlar', risks: 'Riskler', faq: 'SSS' },
    methodsH: 'Yöntemler',
    methodsS: 'Hangi yöntemin size uygun olduğuna muayene ve tetkiklerden sonra birlikte karar verilir.',
    suitH: 'Kimler için uygun?',
    suitYes: 'Genellikle uygun olabilir',
    suitNo: 'Bilinmesi gerekenler',
    signsH: 'Dikkat edilmesi gereken belirtiler',
    signsS: 'Bu belirtiler başka hastalıklarda da görülebilir; varsa vakit kaybetmeden hekime başvurun.',
    recH: 'Süreç ve sonuçlar',
    recS: 'Her hastanın süreci farklıdır; aşağıdakiler genel bir yol haritasıdır.',
    risksH: 'Riskler ve güvenlik',
    faqH: 'Sık sorulan sorular',
    otherH: 'Diğer tedavi alanları',
    ctaH: 'Size uygun seçeneği birlikte belirleyelim',
    ctaS: 'Sorularınızı ve varsa raporlarınızı iletin; ekibimiz sizinle iletişime geçsin.',
    ctaBtn: 'Danışmanlık formu',
    disclaimer: 'Bu sayfa genel bilgilendirme amaçlıdır ve muayenenin yerini tutmaz. Tedavi kararı, uygunluk ve olası riskler sizi muayene eden hekim tarafından değerlendirilir.',
  },
  en: {
    home: 'Home',
    crumbs: 'Treatments',
    facts: { anesthesia: 'Anaesthesia / method', duration: 'Procedure time', hospital: 'Hospital stay', work: 'Back to daily life', follow: 'Follow-up' },
    factsNote: 'Timings are for general information; your personal plan is set by your doctor after examination and tests.',
    nav: { methods: 'Methods', suit: 'Who it suits', signs: 'Symptoms', rec: 'Course and results', risks: 'Risks', faq: 'FAQ' },
    methodsH: 'Methods',
    methodsS: 'Which method suits you is decided together after examination and tests.',
    suitH: 'Who is it for?',
    suitYes: 'Usually suitable if',
    suitNo: 'Good to know',
    signsH: 'Symptoms to watch for',
    signsS: 'These symptoms can have other causes too; if you have them, see a doctor without delay.',
    recH: 'Course and results',
    recS: 'Everyone’s course is different; the following is a general guide.',
    risksH: 'Risks and safety',
    faqH: 'Frequently asked questions',
    otherH: 'Other treatment areas',
    ctaH: 'Let’s find the right option together',
    ctaS: 'Send your questions and any reports; our team will contact you.',
    ctaBtn: 'Consultation form',
    disclaimer: 'This page is general information and does not replace an examination. Suitability, treatment and possible risks are assessed by the doctor who examines you.',
  },
  de: {
    home: 'Startseite',
    crumbs: 'Behandlungen',
    facts: { anesthesia: 'Narkose / Verfahren', duration: 'Dauer des Eingriffs', hospital: 'Klinikaufenthalt', work: 'Zurück in den Alltag', follow: 'Nachsorge' },
    factsNote: 'Zeitangaben dienen der allgemeinen Information; Ihren persönlichen Plan legt Ihr Arzt nach Untersuchung und Befunden fest.',
    nav: { methods: 'Verfahren', suit: 'Für wen geeignet', signs: 'Anzeichen', rec: 'Verlauf und Ergebnisse', risks: 'Risiken', faq: 'FAQ' },
    methodsH: 'Verfahren',
    methodsS: 'Welches Verfahren passt, wird nach Untersuchung und Befunden gemeinsam entschieden.',
    suitH: 'Für wen ist die Behandlung geeignet?',
    suitYes: 'Kann in der Regel infrage kommen',
    suitNo: 'Gut zu wissen',
    signsH: 'Anzeichen, auf die Sie achten sollten',
    signsS: 'Diese Beschwerden können auch andere Ursachen haben; wenn sie auftreten, gehen Sie ohne Verzögerung zum Arzt.',
    recH: 'Verlauf und Ergebnisse',
    recS: 'Jeder Verlauf ist anders; die Angaben sind eine allgemeine Orientierung.',
    risksH: 'Risiken und Sicherheit',
    faqH: 'Häufige Fragen',
    otherH: 'Weitere Behandlungsbereiche',
    ctaH: 'Finden wir gemeinsam die passende Option',
    ctaS: 'Senden Sie Ihre Fragen und ggf. Befunde – unser Team meldet sich bei Ihnen.',
    ctaBtn: 'Beratungsformular',
    disclaimer: 'Diese Seite dient der allgemeinen Information und ersetzt keine Untersuchung. Über Eignung, Behandlung und mögliche Risiken entscheidet der untersuchende Arzt.',
  },
};

export const TREATMENTS = {
  /* ------------------------------------------------------------------ */
  bariatric: {
    tr: {
      title: 'Obezite cerrahisi',
      meta: 'Obezite cerrahisi: tüp mide, gastrik bypass, mini gastrik bypass, mide balonu, endoskopik sleeve ve Bariclip. Kimlere uygun, süreç ve riskler. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Obezite, hayat tarzı değişiklikleriyle tedavi edilemediği durumlarda cerrahi ile tedavi edilebilen bir hastalıktır. Obezite cerrahisi, hayat kalitesini artıran ve yaşam süresine olumlu etkisi olan bir tedavi yöntemidir. Hangi yöntemin size uygun olduğuna vücut kitle indeksiniz, eşlik eden hastalıklarınız ve muayene sonuçlarınıza göre birlikte karar verilir.',
      methods: [
        ['Tüp mide (sleeve gastrektomi)', 'Midenin yaklaşık %75–80’i laparoskopik yöntemle çıkarılır, kalan mide tüp şeklini alır. En sık uygulanan yöntemlerdendir ve kalıcıdır.'],
        ['Gastrik bypass', 'Küçük bir mide cebi oluşturulup ince bağırsağa bağlanır; hem gıda alımı hem de emilim azalır.'],
        ['Mini gastrik bypass', 'Uzun bir mide cebi tek bir bağlantıyla ince bağırsağa birleştirilir; özellikle tip 2 diyabette ve revizyonda tercih edilebilir.'],
        ['Mide balonu', 'Endoskopik olarak yerleştirilen geçici bir balondur; ameliyat gerektirmez.'],
        ['Endoskopik sleeve gastroplasti', 'Mide hacmi, kesi yapılmadan endoskopik dikişlerle içeriden küçültülür.'],
        ['Bariclip', 'Mideden parça çıkarmadan, laparoskopik olarak yerleştirilen bir klipsle hacim kısıtlanır.'],
      ],
      suitYes: ['Vücut kitle indeksi (VKİ) 40 ve üzeri', 'VKİ 35 ve üzeri ile birlikte diyabet, yüksek tansiyon veya uyku apnesi gibi hastalıklar', 'Diyet ve egzersizle kalıcı kilo kaybı sağlanamamış olması', 'Ameliyat sonrası beslenme ve yaşam tarzı değişikliğine hazır olmak'],
      suitNo: ['Uygunluk kararı tetkik ve muayeneden sonra cerrah tarafından verilir', 'Mide balonu gibi ameliyatsız yöntemlerde VKİ sınırları farklıdır', 'Ameliyattan önce çoğu zaman 2–3 haftalık özel bir diyet önerilir'],
      recovery: [
        ['Ameliyat öncesi', 'Tetkikler, ilaçların ve eşlik eden hastalıkların değerlendirilmesi; gerekirse sigara ve bazı ilaçların bırakılması.'],
        ['İlk haftalar', 'Laparoskopik yöntem sayesinde iyileşme genellikle hızlıdır. Beslenme sıvıdan katıya adım adım genişletilir.'],
        ['İlk yıl', 'Düzenli kontroller, vitamin ve mineral takviyesi; kilo kaybının büyük kısmı bu dönemde olur.'],
        ['Uzun vadede', 'Ameliyat bir araçtır; kalıcı sonuç beslenme kurallarına, fiziksel aktiviteye ve düzenli takibe bağlıdır.'],
      ],
      risks: 'Her ameliyatta olduğu gibi obezite cerrahisinin de riskleri vardır: kanama, enfeksiyon, dikiş hattında kaçak, pıhtı, reflü ve vitamin eksiklikleri bunlardan bazılarıdır. Riskler yönteme, yaşa ve kiloya göre değişir ve ameliyat öncesinde ayrıntılı olarak konuşulur.',
      faq: [
        ['Hangi yöntem bana uygun?', 'Vücut kitle indeksiniz, sağlık geçmişiniz, eşlik eden hastalıklarınız ve tetkik sonuçlarınıza göre muayenede birlikte karar verilir.'],
        ['Ameliyattan sonra vitamin almam gerekecek mi?', 'Evet, çoğu hastada uzun süreli multivitamin ve gerektiğinde demir, kalsiyum ve D vitamini desteği gerekir; düzeyler kan tahlilleriyle izlenir.'],
        ['Ne zaman hamile kalabilirim?', 'Genellikle 12–18 ay beklenmesi önerilir; planınızı cerrahınız ve kadın doğum uzmanınızla birlikte yapın.'],
      ],
    },
    en: {
      title: 'Obesity surgery',
      meta: 'Obesity surgery: gastric sleeve, gastric bypass, mini gastric bypass, gastric balloon, endoscopic sleeve and Bariclip. Who it suits, the process and risks. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Obesity is a disease that can be treated with surgery when lifestyle changes are not enough. Obesity surgery improves quality of life and has a positive effect on life expectancy. Which method suits you is decided together based on your body mass index, related conditions and examination results.',
      methods: [
        ['Gastric sleeve (sleeve gastrectomy)', 'About 75–80% of the stomach is removed laparoscopically and the rest forms a tube. One of the most common methods; it is permanent.'],
        ['Gastric bypass', 'A small stomach pouch is created and connected to the small intestine, reducing both intake and absorption.'],
        ['Mini gastric bypass', 'A long stomach pouch is joined to the small intestine with a single connection; often chosen in type 2 diabetes and for revision.'],
        ['Gastric balloon', 'A temporary balloon placed endoscopically; no surgery needed.'],
        ['Endoscopic sleeve gastroplasty', 'The stomach is made smaller from the inside with endoscopic stitches, without incisions.'],
        ['Bariclip', 'Volume is restricted with a laparoscopically placed clip, without removing stomach.'],
      ],
      suitYes: ['Body mass index (BMI) 40 or above', 'BMI 35 or above with conditions such as diabetes, high blood pressure or sleep apnoea', 'Lasting weight loss has not been achieved with diet and exercise', 'Readiness to change diet and lifestyle after surgery'],
      suitNo: ['Suitability is decided by the surgeon after tests and examination', 'BMI limits differ for non-surgical methods such as the gastric balloon', 'A special diet for 2–3 weeks before surgery is often recommended'],
      recovery: [
        ['Before surgery', 'Tests, review of medicines and related conditions; stopping smoking and some medicines if needed.'],
        ['First weeks', 'Thanks to keyhole surgery recovery is usually quick. The diet is expanded step by step from liquid to solid.'],
        ['First year', 'Regular check-ups and vitamin and mineral supplements; most weight is lost in this period.'],
        ['Long term', 'Surgery is a tool; lasting results depend on nutrition rules, physical activity and regular follow-up.'],
      ],
      risks: 'Like any operation, obesity surgery has risks, including bleeding, infection, staple-line leak, blood clots, reflux and vitamin deficiencies. Risks vary with method, age and weight and are discussed in detail before surgery.',
      faq: [
        ['Which method is right for me?', 'This is decided together at your examination based on your BMI, medical history, related conditions and test results.'],
        ['Will I need vitamins after surgery?', 'Yes, most patients need a long-term multivitamin and, if needed, iron, calcium and vitamin D; levels are checked with blood tests.'],
        ['When can I get pregnant?', 'Waiting 12–18 months is usually recommended; plan this with your surgeon and gynaecologist.'],
      ],
    },
    de: {
      title: 'Adipositaschirurgie',
      meta: 'Adipositaschirurgie: Schlauchmagen, Magenbypass, Mini-Bypass, Magenballon, endoskopischer Sleeve und Bariclip. Eignung, Ablauf und Risiken. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Adipositas ist eine Krankheit, die chirurgisch behandelt werden kann, wenn Änderungen des Lebensstils nicht ausreichen. Die Adipositaschirurgie verbessert die Lebensqualität und wirkt sich positiv auf die Lebenserwartung aus. Welches Verfahren passt, wird gemeinsam anhand von Body-Mass-Index, Begleiterkrankungen und Untersuchungsergebnissen entschieden.',
      methods: [
        ['Schlauchmagen (Sleeve-Gastrektomie)', 'Etwa 75–80 % des Magens werden laparoskopisch entfernt, der Rest bildet einen Schlauch. Eines der häufigsten Verfahren; dauerhaft.'],
        ['Magenbypass', 'Eine kleine Magentasche wird mit dem Dünndarm verbunden – Nahrungsmenge und Aufnahme sinken.'],
        ['Mini-Magenbypass', 'Eine lange Magentasche wird mit nur einer Verbindung an den Dünndarm angeschlossen; oft bei Typ-2-Diabetes und als Revision gewählt.'],
        ['Magenballon', 'Ein vorübergehend endoskopisch eingesetzter Ballon; keine Operation nötig.'],
        ['Endoskopische Sleeve-Gastroplastik', 'Der Magen wird ohne Schnitt mit endoskopischen Nähten von innen verkleinert.'],
        ['Bariclip', 'Ein laparoskopisch angebrachter Clip begrenzt das Volumen, ohne Magen zu entfernen.'],
      ],
      suitYes: ['Body-Mass-Index (BMI) ab 40', 'BMI ab 35 mit Erkrankungen wie Diabetes, Bluthochdruck oder Schlafapnoe', 'Mit Diät und Bewegung wurde keine dauerhafte Abnahme erreicht', 'Bereitschaft, Ernährung und Lebensstil nach der OP umzustellen'],
      suitNo: ['Über die Eignung entscheidet der Chirurg nach Befunden und Untersuchung', 'Für nicht-operative Verfahren wie den Magenballon gelten andere BMI-Grenzen', 'Vor der OP wird oft eine 2–3-wöchige spezielle Diät empfohlen'],
      recovery: [
        ['Vor der OP', 'Untersuchungen, Prüfung von Medikamenten und Begleiterkrankungen; ggf. Rauchstopp und Absetzen bestimmter Medikamente.'],
        ['Erste Wochen', 'Dank Laparoskopie verläuft die Genesung meist rasch. Die Kost wird schrittweise von flüssig zu fest aufgebaut.'],
        ['Erstes Jahr', 'Regelmäßige Kontrollen, Vitamin- und Mineralstoffpräparate; der größte Teil der Abnahme erfolgt in dieser Zeit.'],
        ['Langfristig', 'Die OP ist ein Werkzeug; dauerhafte Ergebnisse hängen von Ernährung, Bewegung und regelmäßiger Nachsorge ab.'],
      ],
      risks: 'Wie jede Operation hat auch die Adipositaschirurgie Risiken, etwa Blutung, Infektion, Undichtigkeit der Klammernaht, Thrombose, Reflux und Vitaminmangel. Die Risiken hängen von Verfahren, Alter und Gewicht ab und werden vor der OP ausführlich besprochen.',
      faq: [
        ['Welches Verfahren passt zu mir?', 'Das wird bei der Untersuchung gemeinsam anhand von BMI, Vorgeschichte, Begleiterkrankungen und Befunden entschieden.'],
        ['Brauche ich nach der OP Vitamine?', 'Ja, die meisten Patienten brauchen dauerhaft ein Multivitamin und bei Bedarf Eisen, Kalzium und Vitamin D; die Werte werden im Blut kontrolliert.'],
        ['Wann kann ich schwanger werden?', 'Meist wird empfohlen, 12–18 Monate zu warten; planen Sie dies mit Ihrem Chirurgen und Ihrer Frauenärztin.'],
      ],
    },
  },
  /* ------------------------------------------------------------------ */
  metabolic: {
    tr: {
      title: 'Metabolik cerrahi',
      meta: 'Metabolik cerrahi: tip 2 diyabet ve obezitenin cerrahi tedavisi; nasıl etki eder, kimlere uygundur, yöntemler, tetkikler ve riskler. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Metabolik cerrahi, metabolik bir hastalığın cerrahi yöntemlerle tedavi edilmesini amaçlar. Halk arasında diyabet ya da şeker ameliyatı olarak da bilinir ve hem diyabetin hem de obezitenin birlikte kontrol altına alınmasını sağlayan ameliyatları kapsar. Obezite hastalarının yanı sıra normal kilodaki hastalarda da tip 2 diyabet tedavisi kapsamında uygulanabilir.',
      methodsS: 'Tip 2 diyabetin tedavisi için geliştirilmiş, hem obez hem de normal kilolu hastalara uygulanabilen yöntemler. Hangisinin size uygun olduğuna muayene ve tetkiklerden sonra karar verilir.',
      methods: [
        ['Transit bipartisyon (TB)', 'Tüp mideye ek olarak ince bağırsağın son kısmı mideye bağlanır; bağırsak hormonları uyarılır.'],
        ['Loop transit bipartisyon (SASI)', 'Transit bipartisyonun tek bağlantılı, teknik olarak daha basit varyasyonu.'],
        ['Tüp mide + duodenoileal interpozisyon', 'Tüp mideyle birlikte ince bağırsak bölümlerinin yeri değiştirilerek hormonal etki artırılır.'],
        ['Tüp mide + duodenojejunal bypass', 'Tüp mideyle birlikte onikiparmak bağırsağı devre dışı bırakılır.'],
        ['Tüp mide + jejunoileal interpozisyon', 'Tüp mideyle birlikte ileum bölümü bağırsağın daha üst kısmına taşınır.'],
      ],
      suitYes: ['VKİ 40 ve üzeri tip 2 diyabet hastaları', 'VKİ 35–40 arasında olup ilaç tedavisi ve yaşam tarzı değişikliğine rağmen şeker kontrolü sağlanamayanlar', 'VKİ 30–35 arasında olup insülin dahil tedaviyle şeker kontrolü sağlanamayan tip 2 diyabet hastaları'],
      suitNo: ['Tip 1 diyabet (insülin salgısı olmadığı veya çok az olduğu için fayda sağlamaz)', 'Başka endokrin hastalıklar', 'Cerrahiye engel olacak ağırlıkta kalp ve solunum hastalıkları', 'Ameliyatın hastalığın erken evrelerinde yapılması daha iyi sonuç verir'],
      recovery: [
        ['Ameliyat öncesi tetkikler', 'Kalp ve solunum sistemi değerlendirilir; açlık ve tokluk kan şekeri, HbA1c, tokluk C-peptid ve anti-GAD antikor düzeyleri ölçülür; diyabetin böbrek ve gözlerde yol açtığı hasar değerlendirilir.'],
        ['Sonuçlar', 'Uygun seçilmiş hastaların büyük kısmında kan şekeri kontrolünde belirgin düzelme sağlanır; bir kısmında insülin ve diyabet ilaçları bırakılabilir.'],
        ['Düzelmeyi etkileyenler', 'Diyabetin süresi, ameliyat öncesi insülin ihtiyacı, yaş ve vücudun insülin salgılama kapasitesi.'],
        ['Damar sağlığı', 'Kan şekerinin normale yaklaşması ve dalgalanmaların azalması; kalp, beyin ve bacak damarlarıyla böbrek ve göz hasarının gelişmesini önlemeye veya geciktirmeye yardımcı olabilir.'],
      ],
      risks: 'Metabolik cerrahi sonrası erken ve geç dönemde bazı komplikasyonlar görülebilir; ancak sıklıkları düşüktür. Olası sorunlar arasında zımba hattından kaçak, ameliyat sonrası solunum desteği ihtiyacı, akciğer enfeksiyonu, bacak toplardamarlarında pıhtı, bağırsak tıkanıklığı ve erken dönemde idrar yapma güçlüğü sayılabilir. Erken fark edildiğinde çoğu başarıyla tedavi edilebilir.',
      faq: [
        ['Tip 2 diyabet metabolik cerrahiyle nasıl düzelir?', 'Ameliyatla midenin bir kısmı alınır ve ince bağırsakla bağlantısı yeniden düzenlenir. Bu, insülin salgısını ve etkisini kontrol eden bağırsak hormonlarını değiştirir: inkretinler (özellikle GLP-1) artar, onikiparmak bağırsağından salgılanan anti-inkretinler ve açlık hormonu ghrelin azalır; mide boşalması hızlanır, kalori alımı azalır ve kilo kaybıyla insülin duyarlılığı artar.'],
        ['Normal kilolu hastalarda da uygulanır mı?', 'Evet. Normal kilolu şeker hastalarında tüp mide kilo kaybı için değil kalori kısıtlaması ve hormonal etki için uygulanır; amaç kilo vermek değil, şeker kontrolüdür.'],
        ['Hangi testler gerekir?', 'Kalp-solunum değerlendirmesi, açlık ve tokluk kan şekeri, HbA1c, tokluk C-peptid ve anti-GAD antikoru; ayrıca böbrek ve göz değerlendirmesi.'],
      ],
    },
    en: {
      title: 'Metabolic surgery',
      meta: 'Metabolic surgery: surgical treatment of type 2 diabetes and obesity; how it works, who it suits, methods, tests and risks. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Metabolic surgery aims to treat a metabolic disease surgically. It includes operations that bring both diabetes and obesity under control together. Besides patients with obesity, it can also be used for type 2 diabetes in people of normal weight.',
      methodsS: 'Methods developed to treat type 2 diabetes, suitable for both obese and normal-weight patients. Which one suits you is decided after examination and tests.',
      methods: [
        ['Transit bipartition (TB)', 'In addition to a sleeve, the last part of the small intestine is connected to the stomach, stimulating gut hormones.'],
        ['Loop transit bipartition (SASI)', 'A single-anastomosis, technically simpler variant of transit bipartition.'],
        ['Sleeve + duodeno-ileal interposition', 'Together with a sleeve, segments of the small intestine are repositioned to increase the hormonal effect.'],
        ['Sleeve + duodeno-jejunal bypass', 'Together with a sleeve, the duodenum is bypassed.'],
        ['Sleeve + jejuno-ileal interposition', 'Together with a sleeve, a segment of ileum is moved higher up the intestine.'],
      ],
      suitYes: ['Type 2 diabetes with BMI 40 or above', 'BMI 35–40 with blood sugar uncontrolled despite medicines and lifestyle change', 'BMI 30–35 with type 2 diabetes uncontrolled despite treatment including insulin'],
      suitNo: ['Type 1 diabetes (no or very little insulin production, so no benefit)', 'Other endocrine diseases', 'Heart and lung disease severe enough to rule out surgery', 'Surgery gives better results in the earlier stages of the disease'],
      recovery: [
        ['Tests before surgery', 'Heart and lungs are assessed; fasting and post-meal blood sugar, HbA1c, post-meal C-peptide and anti-GAD antibodies are measured; diabetic damage to kidneys and eyes is evaluated.'],
        ['Results', 'Most well-selected patients see a marked improvement in blood sugar control; some can stop insulin and diabetes medicines.'],
        ['What affects improvement', 'Duration of diabetes, insulin need before surgery, age and the body’s capacity to produce insulin.'],
        ['Blood vessels', 'Bringing blood sugar closer to normal and reducing swings can help prevent or delay damage to vessels of the heart, brain and legs and to the kidneys and eyes.'],
      ],
      risks: 'Some early and late complications can occur after metabolic surgery, though they are uncommon. Possible problems include staple-line leak, breathing support after surgery, chest infection, blood clots in the leg veins, bowel obstruction and early difficulty passing urine. Most can be treated successfully if recognised early.',
      faq: [
        ['How does metabolic surgery improve type 2 diabetes?', 'Part of the stomach is removed and its connection to the small intestine is rearranged. This changes gut hormones that control insulin release and action: incretins (especially GLP-1) increase, anti-incretins from the duodenum and the hunger hormone ghrelin decrease; the stomach empties faster, calorie intake falls and weight loss improves insulin sensitivity.'],
        ['Is it used in people of normal weight?', 'Yes. In normal-weight patients a sleeve is used for calorie restriction and hormonal effect, not weight loss; the goal is blood sugar control.'],
        ['Which tests are needed?', 'Heart and lung assessment, fasting and post-meal blood sugar, HbA1c, post-meal C-peptide and anti-GAD antibodies, plus kidney and eye assessment.'],
      ],
    },
    de: {
      title: 'Metabolische Chirurgie',
      meta: 'Metabolische Chirurgie: operative Behandlung von Typ-2-Diabetes und Adipositas; Wirkweise, Eignung, Verfahren, Untersuchungen und Risiken. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Die metabolische Chirurgie behandelt eine Stoffwechselerkrankung operativ. Sie umfasst Eingriffe, die Diabetes und Adipositas gemeinsam unter Kontrolle bringen. Neben adipösen Patienten kann sie auch bei normalgewichtigen Menschen mit Typ-2-Diabetes eingesetzt werden.',
      methodsS: 'Verfahren zur Behandlung des Typ-2-Diabetes, geeignet für adipöse und normalgewichtige Patienten. Welches passt, wird nach Untersuchung und Befunden entschieden.',
      methods: [
        ['Transit-Bipartition (TB)', 'Zusätzlich zum Schlauchmagen wird der letzte Dünndarmabschnitt an den Magen angeschlossen; Darmhormone werden angeregt.'],
        ['Loop-Transit-Bipartition (SASI)', 'Variante der Transit-Bipartition mit nur einer Verbindung, technisch einfacher.'],
        ['Schlauchmagen + duodeno-ileale Interposition', 'Mit dem Schlauchmagen werden Dünndarmabschnitte verlagert, um die hormonelle Wirkung zu verstärken.'],
        ['Schlauchmagen + duodeno-jejunaler Bypass', 'Mit dem Schlauchmagen wird der Zwölffingerdarm umgangen.'],
        ['Schlauchmagen + jejuno-ileale Interposition', 'Mit dem Schlauchmagen wird ein Ileumabschnitt weiter nach oben verlagert.'],
      ],
      suitYes: ['Typ-2-Diabetes mit BMI ab 40', 'BMI 35–40 und Blutzucker trotz Medikamenten und Lebensstiländerung nicht kontrolliert', 'BMI 30–35 und Typ-2-Diabetes trotz Behandlung einschließlich Insulin nicht kontrolliert'],
      suitNo: ['Typ-1-Diabetes (keine oder kaum Insulinbildung, daher kein Nutzen)', 'Andere Hormonerkrankungen', 'Herz- und Lungenerkrankungen, die eine OP ausschließen', 'Eine Operation im früheren Krankheitsstadium bringt bessere Ergebnisse'],
      recovery: [
        ['Untersuchungen vor der OP', 'Herz und Lunge werden geprüft; Nüchtern- und postprandialer Blutzucker, HbA1c, postprandiales C-Peptid und Anti-GAD-Antikörper werden bestimmt; Diabetesschäden an Nieren und Augen werden beurteilt.'],
        ['Ergebnisse', 'Bei den meisten gut ausgewählten Patienten bessert sich die Blutzuckerkontrolle deutlich; manche können Insulin und Diabetesmedikamente absetzen.'],
        ['Einflussfaktoren', 'Diabetesdauer, Insulinbedarf vor der OP, Alter und die Fähigkeit des Körpers, Insulin zu bilden.'],
        ['Gefäße', 'Ein normalisierter, stabilerer Blutzucker kann helfen, Schäden an Herz-, Hirn- und Beingefäßen sowie an Nieren und Augen zu verhindern oder hinauszuzögern.'],
      ],
      risks: 'Nach metabolischer Chirurgie können frühe und späte Komplikationen auftreten, sie sind jedoch selten. Möglich sind Undichtigkeit der Klammernaht, Atemunterstützung nach der OP, Lungenentzündung, Thrombose in den Beinvenen, Darmverschluss und anfängliche Probleme beim Wasserlassen. Früh erkannt, lassen sich die meisten erfolgreich behandeln.',
      faq: [
        ['Wie bessert sich Typ-2-Diabetes durch die Operation?', 'Ein Teil des Magens wird entfernt und die Verbindung zum Dünndarm neu gestaltet. Das verändert Darmhormone, die Insulinausschüttung und -wirkung steuern: Inkretine (v. a. GLP-1) steigen, Anti-Inkretine aus dem Zwölffingerdarm und das Hungerhormon Ghrelin sinken; der Magen entleert sich schneller, die Kalorienaufnahme sinkt und der Gewichtsverlust verbessert die Insulinempfindlichkeit.'],
        ['Kommt sie auch bei Normalgewicht infrage?', 'Ja. Bei Normalgewicht dient der Schlauchmagen der Kalorienbegrenzung und hormonellen Wirkung, nicht der Abnahme; Ziel ist die Blutzuckerkontrolle.'],
        ['Welche Untersuchungen sind nötig?', 'Herz- und Lungenprüfung, Nüchtern- und postprandialer Blutzucker, HbA1c, postprandiales C-Peptid und Anti-GAD-Antikörper sowie Untersuchung von Nieren und Augen.'],
      ],
    },
  },
  /* ------------------------------------------------------------------ */
  oncologic: {
    tr: {
      title: 'Onkolojik cerrahi',
      meta: 'Onkolojik cerrahi: mide ve pankreas kanseri başta olmak üzere sindirim sistemi kanserlerinde cerrahi tedavi ve erken teşhis. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Prof. Dr. Burak Kavlakoğlu, uzun yıllar onkoloji eğitim ve araştırma hastanesinde görev yapmış bir cerrahtır. Yemek borusu, mide, kalın bağırsak, karaciğer, pankreas ve safra yolları kanserlerinin cerrahi tedavisiyle ilgilenmektedir. Kanser tedavisinde en önemli adım erken teşhistir; tedavi kararı, farklı uzmanlık dallarından hekimlerin katıldığı tümör konseyinde verilir.',
      methodsS: 'Hastalığın yerine ve evresine göre uygulanan ameliyatlardan bazıları.',
      methods: [
        ['Mide kanseri', 'D2–D3 lenf bezi temizliği ile total veya subtotal gastrektomi.'],
        ['Pankreas tümörleri', 'Whipple ameliyatı, subtotal veya total pankreatektomi.'],
        ['Yemek borusu kanseri', 'Ivor Lewis ve transhiatal özofajektomi.'],
        ['Karaciğer tümörleri', 'Hepatik lobektomiler.'],
        ['Kalın bağırsak ve rektum kanseri', 'Rektumda total mezorektal eksizyon, kolonda komplet mezokolik eksizyon.'],
        ['Meme kanseri', 'Meme koruyucu cerrahi veya mastektomi; sentinel lenf bezi biyopsisi.'],
      ],
      recovery: [
        ['Erken teşhis', 'Erken evrede yakalanan kanserlerde tedavi başarısı belirgin şekilde yüksektir; tarama programları bu nedenle önemlidir.'],
        ['Tanı ve evreleme', 'Biyopsi ve patoloji ile tanı konur; PET-BT gibi tetkiklerle hastalığın yayılımı değerlendirilir.'],
        ['Tümör konseyi', 'Tüm tetkikler, onkolojiyle ilgili farklı uzmanlık dallarından hekimlerin katıldığı konseyde değerlendirilir ve en uygun tedaviye karar verilir.'],
      ],
      risks: 'Kanser ameliyatları büyük ameliyatlardır; kapsamı ve riskleri hastalığın yerine, evresine ve kişinin genel durumuna göre değişir ve tedavi öncesinde ayrıntılı olarak konuşulur.',
      faq: [
        ['Alternatif tedaviler hakkında ne düşünmeliyim?', 'Kanserle şaka olmaz. Erken teşhis hayat kurtarır; alternatif tıp yöntemleriyle vakit kaybedilmemeli, etkinliği kanıtlanmamış tedavilere bel bağlanmamalıdır.'],
      ],
    },
    en: {
      title: 'Surgical oncology',
      meta: 'Surgical oncology: surgery and early diagnosis for digestive cancers, especially stomach and pancreatic cancer. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Prof. Dr. Burak Kavlakoğlu worked for many years at an oncology training and research hospital. He performs surgery for cancers of the oesophagus, stomach, colon, liver, pancreas and bile ducts. The most important step in cancer treatment is early diagnosis; treatment decisions are made by a tumour board of doctors from different specialties.',
      methodsS: 'Some of the operations performed, depending on the location and stage of the disease.',
      methods: [
        ['Stomach cancer', 'Total or subtotal gastrectomy with D2–D3 lymph node dissection.'],
        ['Pancreatic tumours', 'Whipple procedure, subtotal or total pancreatectomy.'],
        ['Oesophageal cancer', 'Ivor Lewis and transhiatal oesophagectomy.'],
        ['Liver tumours', 'Hepatic lobectomies.'],
        ['Colon and rectal cancer', 'Total mesorectal excision for rectal cancer, complete mesocolic excision for colon cancer.'],
        ['Breast cancer', 'Breast-conserving surgery or mastectomy; sentinel lymph node biopsy.'],
      ],
      recovery: [
        ['Early diagnosis', 'Treatment success is markedly higher in cancers found early, which is why screening matters.'],
        ['Diagnosis and staging', 'Diagnosis is made by biopsy and pathology; tests such as PET-CT assess spread.'],
        ['Tumour board', 'All results are reviewed by a board of doctors from different oncology specialties, who decide on the most suitable treatment.'],
      ],
      risks: 'Cancer operations are major surgery; their extent and risks depend on the location and stage of the disease and your general health and are discussed in detail before treatment.',
      faq: [
        ['What about alternative treatments?', 'Cancer is serious. Early diagnosis saves lives; do not lose time with alternative medicine or rely on treatments without proven effect.'],
      ],
    },
    de: {
      title: 'Onkologische Chirurgie',
      meta: 'Onkologische Chirurgie: Operation und Früherkennung bei Krebs des Verdauungstrakts, insbesondere Magen- und Bauchspeicheldrüsenkrebs. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Prof. Dr. Burak Kavlakoğlu war viele Jahre an einem onkologischen Lehr- und Forschungskrankenhaus tätig. Er operiert Krebserkrankungen der Speiseröhre, des Magens, des Dickdarms, der Leber, der Bauchspeicheldrüse und der Gallenwege. Der wichtigste Schritt ist die Früherkennung; über die Behandlung entscheidet eine Tumorkonferenz mit Ärzten verschiedener Fachrichtungen.',
      methodsS: 'Einige der Operationen, je nach Lage und Stadium der Erkrankung.',
      methods: [
        ['Magenkrebs', 'Totale oder subtotale Gastrektomie mit D2–D3-Lymphknotenentfernung.'],
        ['Tumoren der Bauchspeicheldrüse', 'Whipple-Operation, subtotale oder totale Pankreatektomie.'],
        ['Speiseröhrenkrebs', 'Ivor-Lewis- und transhiatale Ösophagektomie.'],
        ['Lebertumoren', 'Leberlappenresektionen.'],
        ['Dickdarm- und Mastdarmkrebs', 'Totale mesorektale Exzision beim Rektumkarzinom, komplette mesokolische Exzision beim Kolonkarzinom.'],
        ['Brustkrebs', 'Brusterhaltende Operation oder Mastektomie; Wächterlymphknoten-Biopsie.'],
      ],
      recovery: [
        ['Früherkennung', 'Bei früh entdecktem Krebs ist der Behandlungserfolg deutlich höher – deshalb ist Vorsorge so wichtig.'],
        ['Diagnose und Stadium', 'Die Diagnose erfolgt durch Biopsie und Pathologie; Untersuchungen wie PET-CT zeigen die Ausbreitung.'],
        ['Tumorkonferenz', 'Alle Befunde werden von Ärzten verschiedener onkologischer Fachrichtungen beurteilt, die die passende Behandlung festlegen.'],
      ],
      risks: 'Krebsoperationen sind große Eingriffe; Umfang und Risiken hängen von Lage, Stadium und Allgemeinzustand ab und werden vor der Behandlung ausführlich besprochen.',
      faq: [
        ['Was ist von alternativen Behandlungen zu halten?', 'Krebs ist ernst. Früherkennung rettet Leben; verlieren Sie keine Zeit mit alternativer Medizin und verlassen Sie sich nicht auf Behandlungen ohne nachgewiesene Wirkung.'],
      ],
    },
  },
};

withExtra(TL);
Object.values(TREATMENTS).forEach((m) => withExtra(m));
