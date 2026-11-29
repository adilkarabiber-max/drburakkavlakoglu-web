// Metabolic surgery procedures. Source: drburakkavlakoglu.com (old site), corrected and shortened.
// Must be approved by the doctor.
export default [
  {
    key: 'transit-bipartition',
    slug: { tr: 'transit-bipartisyon', en: 'transit-bipartition', de: 'transit-bipartition' },
    tr: {
      name: 'Transit bipartisyon',
      title: 'Transit bipartisyon ameliyatı',
      meta: 'Transit bipartisyon ve loop transit bipartisyon (SASI): tip 2 diyabette metabolik cerrahi; nasıl çalışır, nasıl yapılır, avantajları. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Transit bipartisyon, fazla kilosu çok olmasa da tip 2 diyabetin iyileştirilmesinde tercih edilebilen gelişmiş bir metabolik cerrahi yöntemidir. Amaç, ince bağırsak hormonlarını uyararak kan şekerini kontrol altına almak ve insülin direncini kırmaktır.',
      facts: { anesthesia: 'Genel anestezi, laparoskopik' },
      steps: [
        ['Tüp mide', 'Önce sleeve gastrektomi yapılır; mide hacminin yaklaşık %70’i işlevsiz hale gelir ve açlık hormonu ghrelin salgısı azalır.'],
        ['İnce bağırsağın ayrılması', 'Yaklaşık 5 metrelik ince bağırsağın ilk 250 cm’i korunur ve işaretlenen noktadan bağırsak ayrılır.'],
        ['İleum bağlantısı', 'İnsülin salgısını düzenleyen inkretin hormonları (GLP-1, oksintomodulin, PYY) ince bağırsağın son kısmı olan ileumdan salgılanır. İleum, küçültülen mideye bağlanır; böylece besinler ileuma daha erken ulaşır. Bağırsağın diğer ucu son 150 cm’lik bölüme birleştirilir.'],
        ['Onikiparmak bağırsağı korunur', 'Mide ve onikiparmak bağırsağının bütünlüğü korunur; gerektiğinde ameliyat sonrası her türlü endoskopik işlem yapılabilir.'],
      ],
      suitYes: ['Kilosu normale yakın veya normal olan tip 2 diyabet hastalarında şeker kontrolünü ilaçsız sağlamayı hedefleyen uygun hastalar', 'Pankreasında hâlâ insülin salgısı olan hastalar (testlerle belirlenir)'],
      suitNo: ['Tip 1 diyabet', 'Uygunluk diyabetin süresi, yaş, insülin ihtiyacı ve C-peptid gibi testlere göre değerlendirilir'],
      recovery: [
        ['Sonuç', 'Uygun seçilmiş tip 2 diyabet hastalarının önemli bir kısmında ilaç ihtiyacı ortadan kalkabilir veya azalabilir; bir kısmında yalnızca hap tedavisiyle kontrol sağlanabilir.'],
        ['Normal hayata dönüş', 'Güçlü hormonal etkisiyle hastalar genellikle kısa sürede normal hayatlarına döner.'],
      ],
      risks: 'Emilim oldukça sınırlı ölçüde değiştiği için sindirim sistemine bağlı yan etkiler genellikle sınırlıdır; loop transit bipartisyonun en önemli avantajlarından biri derin vitamin ve mineral eksikliklerine yol açmamasıdır. Bununla birlikte her ameliyatta olduğu gibi kaçak, kanama ve enfeksiyon gibi riskler vardır ve ameliyat öncesi ayrıntılı olarak konuşulmalıdır.',
      faq: [
        ['Neden geliştirildi?', '1990’larda yapılan çalışmalar, sindirim sisteminin ilk bölümündeki artmış hormonal aktivitenin diyabete katkıda bulunduğunu göstermiştir. Sergio Santoro’nun çalışmaları, yüksek glisemik indeksli gıdaların sindirim sisteminin ilk kısmında hormonal aşırı aktiviteye, son kısmında ise yetersizliğe yol açtığını ortaya koymuştur. Transit bipartisyon bu dengesizliği düzeltmek amacıyla geliştirilmiştir.'],
        ['Loop transit bipartisyon (SASI) nedir?', 'Tek bağlantılı (single anastomosis sleeve ileal bypass) bir varyasyondur. Diğer yöntemlerden elde edilen verilerle geliştirilmiş, teknik olarak daha basit ve nispeten daha düşük riskli bir seçenektir.'],
      ],
    },
    en: {
      name: 'Transit bipartition',
      title: 'Transit bipartition surgery',
      meta: 'Transit bipartition and loop transit bipartition (SASI): metabolic surgery for type 2 diabetes; how it works, how it is done, advantages. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Transit bipartition is an advanced metabolic operation that can be chosen to improve type 2 diabetes even when excess weight is limited. The aim is to control blood sugar and overcome insulin resistance by stimulating hormones from the small intestine.',
      facts: { anesthesia: 'General anaesthesia, laparoscopic' },
      steps: [
        ['Sleeve', 'First a sleeve gastrectomy is performed; about 70% of the stomach is taken out of function and secretion of the hunger hormone ghrelin falls.'],
        ['Dividing the small intestine', 'Of roughly 5 metres of small intestine, the first 250 cm are preserved and the bowel is divided at the marked point.'],
        ['Ileal connection', 'Incretin hormones that regulate insulin (GLP-1, oxyntomodulin, PYY) are released from the ileum, the last part of the small intestine. The ileum is connected to the reduced stomach so that food reaches it earlier. The other end is joined to the final 150 cm.'],
        ['Duodenum preserved', 'The stomach and duodenum remain intact, so any endoscopic procedure can still be performed afterwards.'],
      ],
      suitYes: ['Suitable patients with type 2 diabetes and normal or near-normal weight, aiming for blood sugar control without medicines', 'Patients whose pancreas still produces insulin (determined by tests)'],
      suitNo: ['Type 1 diabetes', 'Suitability is assessed by diabetes duration, age, insulin need and tests such as C-peptide'],
      recovery: [
        ['Outcome', 'In a large share of well-selected patients with type 2 diabetes, the need for medicines may disappear or decrease; in some, control is achieved with tablets alone.'],
        ['Back to normal life', 'Thanks to its strong hormonal effect, patients usually return to normal life quickly.'],
      ],
      risks: 'Because absorption is changed only gently, digestive side effects are usually limited; one of the main advantages of loop transit bipartition is that it does not cause severe vitamin and mineral deficiencies. As with any operation there are risks such as leak, bleeding and infection, which should be discussed in detail beforehand.',
      faq: [
        ['Why was it developed?', 'Studies in the 1990s showed that increased hormonal activity in the first part of the digestive tract contributes to diabetes. Work by Sergio Santoro showed that high-glycaemic foods cause hormonal over-activity in the first part of the gut and under-activity in the last part. Transit bipartition was developed to correct this imbalance.'],
        ['What is loop transit bipartition (SASI)?', 'A single-anastomosis variant (single anastomosis sleeve ileal bypass). Developed from experience with other methods, it is technically simpler and carries relatively lower risk.'],
      ],
    },
    de: {
      name: 'Transit-Bipartition',
      title: 'Transit-Bipartition',
      meta: 'Transit-Bipartition und Loop-Transit-Bipartition (SASI): metabolische Chirurgie bei Typ-2-Diabetes; Wirkweise, Ablauf, Vorteile. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Die Transit-Bipartition ist ein fortgeschrittenes metabolisches Verfahren, das zur Verbesserung eines Typ-2-Diabetes gewählt werden kann, auch wenn kaum Übergewicht besteht. Ziel ist es, über Hormone des Dünndarms den Blutzucker zu kontrollieren und die Insulinresistenz zu durchbrechen.',
      facts: { anesthesia: 'Vollnarkose, laparoskopisch' },
      steps: [
        ['Schlauchmagen', 'Zuerst erfolgt eine Sleeve-Gastrektomie; etwa 70 % des Magens werden funktionslos und die Ausschüttung des Hungerhormons Ghrelin sinkt.'],
        ['Teilung des Dünndarms', 'Von etwa 5 Metern Dünndarm bleiben die ersten 250 cm erhalten; an der markierten Stelle wird der Darm durchtrennt.'],
        ['Ileum-Anschluss', 'Inkretin-Hormone, die die Insulinausschüttung steuern (GLP-1, Oxyntomodulin, PYY), stammen aus dem Ileum, dem letzten Dünndarmabschnitt. Das Ileum wird an den verkleinerten Magen angeschlossen, sodass die Nahrung es früher erreicht. Das andere Ende wird mit den letzten 150 cm verbunden.'],
        ['Zwölffingerdarm bleibt erhalten', 'Magen und Zwölffingerdarm bleiben intakt; spätere endoskopische Untersuchungen sind weiterhin möglich.'],
      ],
      suitYes: ['Geeignete Patienten mit Typ-2-Diabetes und normalem oder fast normalem Gewicht, Ziel: Blutzuckerkontrolle ohne Medikamente', 'Patienten, deren Bauchspeicheldrüse noch Insulin bildet (wird durch Tests festgestellt)'],
      suitNo: ['Typ-1-Diabetes', 'Die Eignung richtet sich nach Diabetesdauer, Alter, Insulinbedarf und Werten wie C-Peptid'],
      recovery: [
        ['Ergebnis', 'Bei einem großen Teil gut ausgewählter Patienten mit Typ-2-Diabetes kann der Medikamentenbedarf entfallen oder sinken; bei manchen genügen Tabletten.'],
        ['Rückkehr in den Alltag', 'Dank der starken hormonellen Wirkung kehren die Patienten meist rasch in ihren Alltag zurück.'],
      ],
      risks: 'Da die Aufnahme nur behutsam verändert wird, sind Nebenwirkungen im Verdauungstrakt meist begrenzt; ein wichtiger Vorteil der Loop-Transit-Bipartition ist, dass sie keine ausgeprägten Vitamin- und Mineralstoffmängel verursacht. Wie bei jeder Operation bestehen Risiken wie Undichtigkeit, Blutung und Infektion, die vorher ausführlich besprochen werden sollten.',
      faq: [
        ['Warum wurde sie entwickelt?', 'Studien in den 1990er-Jahren zeigten, dass eine erhöhte hormonelle Aktivität im oberen Verdauungstrakt zum Diabetes beiträgt. Arbeiten von Sergio Santoro zeigten, dass Nahrung mit hohem glykämischem Index oben eine hormonelle Überaktivität und unten eine Unteraktivität bewirkt. Die Transit-Bipartition soll dieses Ungleichgewicht korrigieren.'],
        ['Was ist die Loop-Transit-Bipartition (SASI)?', 'Eine Variante mit nur einer Verbindung (Single Anastomosis Sleeve Ileal Bypass). Sie wurde aus den Erfahrungen anderer Verfahren entwickelt, ist technisch einfacher und relativ risikoärmer.'],
      ],
    },
  },
  {
    key: 'diabetes',
    slug: { tr: 'diyabet-cerrahisi', en: 'diabetes-surgery', de: 'diabetes-chirurgie' },
    tr: {
      name: 'Diyabet cerrahisi',
      title: 'Diyabet cerrahisi (şeker ameliyatı)',
      meta: 'Diyabet cerrahisi: tip 2 diyabette cerrahi tedavi; kimler aday, hangi testler gerekir, avantajları ve yaklaşım. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Halk arasında şeker ameliyatı olarak bilinen diyabet cerrahisi, tip 2 diyabetin kontrol altına alınmasını amaçlar. Tüm diyabet vakalarının yaklaşık %95’ini oluşturan tip 2 diyabet, genellikle 40 yaşından sonra ortaya çıkar ve en önemli nedenlerinden biri fazla kilodur. Amaç, hastanın ilaçsız veya ilaçlara daha az bağımlı şekilde yaşamını sürdürmesidir.',
      steps: [
        ['Önce ilaçsız ve ilaçlı tedavi', 'Tip 2 diyabetli hastalarda önce diyet, egzersiz ve gerekirse ilaç tedavisi uygulanır. Bunlara rağmen hastalık kontrol altına alınamıyorsa cerrahi tedavi düşünülebilir.'],
        ['Aday değerlendirmesi', 'Her tip 2 diyabet hastası cerrahi adayı değildir. Testlerle pankreastan hâlâ insülin salgılanıp salgılanmadığı belirlenir; diyabetin süresi, obezite varlığı, yaş ve C-peptid düzeyleri değerlendirilir.'],
        ['Uygun yöntemin seçimi', 'Sonuçlar uygunsa hasta, metabolik cerrahi yöntemlerinden kendisine uygun olanı için hazırlanır.'],
        ['Destek', 'Diyetisyen desteğiyle doğru beslenme seçimleri yapılır ve tedavi sürecinde gerekli psikolojik destek sağlanır.'],
      ],
      suitYes: ['Diyet, egzersiz ve ilaç tedavisine rağmen kontrol altına alınamayan tip 2 diyabet', 'Pankreasında hâlâ insülin salgısı olan hastalar'],
      suitNo: ['Tip 1 diyabet', 'Uygunluk testler ve muayene sonrası belirlenir'],
      recovery: [
        ['Hedef', 'Kan şekerini ilaçsız normale yaklaştırmak veya hastalığı daha az ilaçla kontrol altına almak.'],
        ['Ek faydalar', 'Yüksek kolesterol, yüksek tansiyon ve uyku apnesi gibi metabolik bozukluklarda iyileşme sağlanabilir.'],
      ],
      risks: 'Diyabet cerrahisi de bir ameliyattır ve riskleri vardır; uygulanan yönteme göre değişen bu riskler, ameliyat öncesinde hekiminizle ayrıntılı olarak konuşulmalıdır.',
      faq: [
        ['Diyabet cerrahisinin obezite cerrahisinden farkı nedir?', 'Diyabet cerrahisi yalnızca fazla kiloyu değil, metabolik hastalıkları kontrol etmeyi hedefler. Normal kilolu tip 2 diyabet hastalarında da uygulanabilen yöntemler vardır.'],
        ['Tip 2 diyabet neden olur?', 'Kan şekeri yüksekliğinin iki nedeni vardır: insülin salgısının yetersizliği ve insülin direnci (kanda yeterli insülin olduğu halde etkisini gösterememesi). Genetik yatkınlık, obezite ve hareketsizlik başlıca tetikleyicilerdir; tedavi edilmezse kalp, böbrek ve gözler zarar görebilir.'],
      ],
    },
    en: {
      name: 'Diabetes surgery',
      title: 'Diabetes surgery',
      meta: 'Diabetes surgery: surgical treatment of type 2 diabetes; who is a candidate, which tests are needed, benefits and approach. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Diabetes surgery aims to bring type 2 diabetes under control. Type 2 diabetes accounts for about 95% of all diabetes, usually appears after the age of 40, and excess weight is one of its main causes. The aim is for patients to live without medicines or with less dependence on them.',
      steps: [
        ['Lifestyle and medicines first', 'Patients with type 2 diabetes first receive diet, exercise and, if needed, medication. If the disease remains uncontrolled, surgery may be considered.'],
        ['Candidate assessment', 'Not every patient with type 2 diabetes is a candidate. Tests show whether the pancreas still produces insulin; diabetes duration, obesity, age and C-peptide levels are assessed.'],
        ['Choosing the method', 'If results are suitable, the patient is prepared for the appropriate metabolic operation.'],
        ['Support', 'A dietitian helps with the right food choices and psychological support is provided during treatment.'],
      ],
      suitYes: ['Type 2 diabetes not controlled despite diet, exercise and medicines', 'Patients whose pancreas still produces insulin'],
      suitNo: ['Type 1 diabetes', 'Suitability is decided after tests and examination'],
      recovery: [
        ['Goal', 'Bringing blood sugar close to normal without medicines, or controlling the disease with fewer medicines.'],
        ['Additional benefits', 'Metabolic disorders such as high cholesterol, high blood pressure and sleep apnoea may improve.'],
      ],
      risks: 'Diabetes surgery is an operation and carries risks; these depend on the method and should be discussed with your doctor in detail beforehand.',
      faq: [
        ['How does diabetes surgery differ from obesity surgery?', 'Diabetes surgery aims to control metabolic disease, not only excess weight. Some methods can also be used in patients with type 2 diabetes and normal weight.'],
        ['What causes type 2 diabetes?', 'High blood sugar has two causes: insufficient insulin secretion and insulin resistance (insulin is present but does not work properly). Genetics, obesity and inactivity are the main triggers; untreated, it can damage the heart, kidneys and eyes.'],
      ],
    },
    de: {
      name: 'Diabetes-Chirurgie',
      title: 'Diabetes-Chirurgie',
      meta: 'Diabetes-Chirurgie: operative Behandlung des Typ-2-Diabetes; wer infrage kommt, welche Tests nötig sind, Vorteile und Vorgehen. Prof. Dr. Burak Kavlakoğlu.',
      intro: 'Die Diabetes-Chirurgie soll einen Typ-2-Diabetes unter Kontrolle bringen. Typ-2-Diabetes macht etwa 95 % aller Diabetesfälle aus, tritt meist nach dem 40. Lebensjahr auf, und Übergewicht ist eine der Hauptursachen. Ziel ist ein Leben ohne oder mit weniger Medikamenten.',
      steps: [
        ['Zuerst Lebensstil und Medikamente', 'Bei Typ-2-Diabetes stehen zunächst Ernährung, Bewegung und bei Bedarf Medikamente. Bleibt die Erkrankung trotzdem unkontrolliert, kann eine Operation erwogen werden.'],
        ['Prüfung der Eignung', 'Nicht jeder Patient mit Typ-2-Diabetes kommt infrage. Tests zeigen, ob die Bauchspeicheldrüse noch Insulin bildet; Diabetesdauer, Übergewicht, Alter und C-Peptid werden beurteilt.'],
        ['Wahl des Verfahrens', 'Bei passenden Ergebnissen wird der Patient auf das geeignete metabolische Verfahren vorbereitet.'],
        ['Begleitung', 'Ernährungsberatung hilft bei der richtigen Kost, und während der Behandlung gibt es psychologische Unterstützung.'],
      ],
      suitYes: ['Typ-2-Diabetes, der trotz Ernährung, Bewegung und Medikamenten nicht kontrolliert ist', 'Patienten, deren Bauchspeicheldrüse noch Insulin bildet'],
      suitNo: ['Typ-1-Diabetes', 'Die Eignung wird nach Tests und Untersuchung festgelegt'],
      recovery: [
        ['Ziel', 'Blutzucker ohne Medikamente annähernd normalisieren oder die Erkrankung mit weniger Medikamenten kontrollieren.'],
        ['Weitere Vorteile', 'Stoffwechselstörungen wie hohe Blutfette, Bluthochdruck und Schlafapnoe können sich bessern.'],
      ],
      risks: 'Auch die Diabetes-Chirurgie ist eine Operation mit Risiken; diese hängen vom Verfahren ab und sollten vorher ausführlich mit dem Arzt besprochen werden.',
      faq: [
        ['Was unterscheidet sie von der Adipositaschirurgie?', 'Die Diabetes-Chirurgie zielt auf die Kontrolle von Stoffwechselerkrankungen, nicht nur auf das Übergewicht. Manche Verfahren kommen auch bei normalgewichtigen Patienten mit Typ-2-Diabetes infrage.'],
        ['Wie entsteht Typ-2-Diabetes?', 'Erhöhter Blutzucker hat zwei Ursachen: zu wenig Insulin und Insulinresistenz (Insulin ist vorhanden, wirkt aber nicht richtig). Veranlagung, Übergewicht und Bewegungsmangel sind die wichtigsten Auslöser; unbehandelt können Herz, Nieren und Augen geschädigt werden.'],
      ],
    },
  },
];
