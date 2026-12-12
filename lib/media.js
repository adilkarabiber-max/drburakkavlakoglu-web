// Media page: congress, training and operating-room photos. Captions state only what the photo shows
// (event name, place, date printed on the banner); nothing invented. Files live in /public/img/media.

export const MEDIA_T = {
  tr: { eyebrow: 'Medya', h: 'Medya ve etkinlikler', lead: 'Ulusal ve uluslararası kongreler, bilimsel toplantılar, eğitim programları ve ameliyathaneden kareler.', home: 'Kongrelerden, eğitimlerden ve ameliyathaneden kareler.', all: 'Tüm medya', photos: 'fotoğraf', close: 'Kapat', prev: 'Önceki', next: 'Sonraki', videos: 'Videolar' },
  en: { eyebrow: 'Media', h: 'Media and events', lead: 'Photos from national and international congresses, scientific meetings, training programmes and the operating room.', home: 'Photos from congresses, training and the operating room.', all: 'All media', photos: 'photos', close: 'Close', prev: 'Previous', next: 'Next', videos: 'Videos' },
  de: { eyebrow: 'Medien', h: 'Medien und Veranstaltungen', lead: 'Bilder von nationalen und internationalen Kongressen, wissenschaftlichen Tagungen, Fortbildungen und aus dem Operationssaal.', home: 'Bilder von Kongressen, Fortbildungen und aus dem OP.', all: 'Alle Medien', photos: 'Fotos', close: 'Schließen', prev: 'Zurück', next: 'Weiter', videos: 'Videos' },
  sq: { eyebrow: 'Media', h: 'Media dhe aktivitete', lead: 'Foto nga kongrese kombëtare dhe ndërkombëtare, takime shkencore, programe trajnimi dhe nga salla e operacionit.', home: 'Foto nga kongreset, trajnimet dhe salla e operacionit.', all: 'Të gjitha', photos: 'foto', close: 'Mbyll', prev: 'E mëparshmja', next: 'Tjetra', videos: 'Video' },
  fr: { eyebrow: 'Médias', h: 'Médias et événements', lead: 'Photos de congrès nationaux et internationaux, de réunions scientifiques, de formations et du bloc opératoire.', home: 'Photos de congrès, de formations et du bloc opératoire.', all: 'Tous les médias', photos: 'photos', close: 'Fermer', prev: 'Précédent', next: 'Suivant', videos: 'Vidéos' },
  ru: { eyebrow: 'Медиа', h: 'Медиа и события', lead: 'Фотографии с национальных и международных конгрессов, научных встреч, обучающих программ и из операционной.', home: 'Фото с конгрессов, обучения и из операционной.', all: 'Все медиа', photos: 'фото', close: 'Закрыть', prev: 'Назад', next: 'Далее', videos: 'Видео' },
  ar: { eyebrow: 'الإعلام', h: 'الإعلام والفعاليات', lead: 'صور من المؤتمرات الوطنية والدولية والاجتماعات العلمية وبرامج التدريب ومن غرفة العمليات.', home: 'صور من المؤتمرات والتدريب وغرفة العمليات.', all: 'كل الوسائط', photos: 'صور', close: 'إغلاق', prev: 'السابق', next: 'التالي', videos: 'فيديوهات' },
};

export const MEDIA_GROUPS = [
  {
    key: 'oxford',
    t: {
      tr: 'IBC Oxford Dünya Kongresi – Oxford Üniversitesi',
      en: 'IBC Oxford World Congress – University of Oxford',
      de: 'IBC Oxford World Congress – Universität Oxford',
      sq: 'Kongresi Botëror IBC Oxford – Universiteti i Oksfordit',
      fr: 'Congrès mondial IBC Oxford – Université d’Oxford',
      ru: 'Всемирный конгресс IBC Oxford – Оксфордский университет',
      ar: 'مؤتمر IBC أكسفورد العالمي – جامعة أكسفورد',
    },
    items: [
      { f: 'ibc-oxford-roportaj', tr: 'Kongre sırasında röportaj', en: 'Interview during the congress', de: 'Interview während des Kongresses', sq: 'Intervistë gjatë kongresit', fr: 'Interview pendant le congrès', ru: 'Интервью во время конгресса', ar: 'مقابلة خلال المؤتمر' },
      { f: 'ibc-oxford-giris', tr: 'International Bariatric Club (IBC) kongresi, Oxford', en: 'International Bariatric Club (IBC) congress, Oxford', de: 'Kongress des International Bariatric Club (IBC), Oxford', sq: 'Kongresi i International Bariatric Club (IBC), Oksford', fr: 'Congrès de l’International Bariatric Club (IBC), Oxford', ru: 'Конгресс International Bariatric Club (IBC), Оксфорд', ar: 'مؤتمر النادي الدولي لجراحة السمنة (IBC)، أكسفورد' },
      { f: 'ibc-oxford-oturum', tr: 'Oturum sonrası katılımcılarla', en: 'With participants after a session', de: 'Mit Teilnehmern nach einer Sitzung', sq: 'Me pjesëmarrësit pas një seance', fr: 'Avec les participants après une session', ru: 'С участниками после заседания', ar: 'مع المشاركين بعد إحدى الجلسات' },
      { f: 'ibc-oxford-meslektaslar', tr: 'Kongrede meslektaşlarla', en: 'With colleagues at the congress', de: 'Mit Kollegen auf dem Kongress', sq: 'Me kolegë në kongres', fr: 'Avec des confrères au congrès', ru: 'С коллегами на конгрессе', ar: 'مع الزملاء في المؤتمر' },
      { f: 'oxford-gala', tr: 'Kongre akşam yemeği, Christ Church', en: 'Congress dinner, Christ Church', de: 'Kongressdinner, Christ Church', sq: 'Darka e kongresit, Christ Church', fr: 'Dîner du congrès, Christ Church', ru: 'Ужин конгресса, Christ Church', ar: 'عشاء المؤتمر، كرايست تشيرش' },
      { f: 'oxford-christ-church', tr: 'Christ Church, Oxford', en: 'Christ Church, Oxford', de: 'Christ Church, Oxford', sq: 'Christ Church, Oksford', fr: 'Christ Church, Oxford', ru: 'Christ Church, Оксфорд', ar: 'كرايست تشيرش، أكسفورد' },
      { f: 'oxford-merton', tr: 'Oxford', en: 'Oxford', de: 'Oxford', sq: 'Oksford', fr: 'Oxford', ru: 'Оксфорд', ar: 'أكسفورد' },
    ],
  },
  {
    key: 'congress',
    t: {
      tr: 'Kongreler ve bilimsel toplantılar',
      en: 'Congresses and scientific meetings',
      de: 'Kongresse und wissenschaftliche Tagungen',
      sq: 'Kongrese dhe takime shkencore',
      fr: 'Congrès et réunions scientifiques',
      ru: 'Конгрессы и научные встречи',
      ar: 'المؤتمرات والاجتماعات العلمية',
    },
    items: [
      { f: 'ibc-turkiye-summit-2025', tr: '1. IBC Türkiye Zirvesi, İstanbul (Haziran 2025)', en: 'First IBC Türkiye Summit, Istanbul (June 2025)', de: 'Erster IBC Türkiye Summit, Istanbul (Juni 2025)', sq: 'Samiti i parë IBC Türkiye, Stamboll (qershor 2025)', fr: 'Premier sommet IBC Türkiye, Istanbul (juin 2025)', ru: 'Первый саммит IBC Türkiye, Стамбул (июнь 2025)', ar: 'قمة IBC تركيا الأولى، إسطنبول (يونيو 2025)' },
      { f: 'kongre-sunumu', tr: 'Bilimsel toplantıda sunum', en: 'Giving a talk at a scientific meeting', de: 'Vortrag auf einer wissenschaftlichen Tagung', sq: 'Prezantim në një takim shkencor', fr: 'Présentation lors d’une réunion scientifique', ru: 'Доклад на научной встрече', ar: 'تقديم محاضرة في اجتماع علمي' },
      { f: 'dimer-diabetes-2024-panel', tr: 'DIMER Diabetes 2024, İleri Diyabet Kursu, İstanbul (21–23 Kasım 2024)', en: 'DIMER Diabetes 2024, Postgraduate Course in Advanced Diabetes, Istanbul (21–23 November 2024)', de: 'DIMER Diabetes 2024, Fortbildungskurs Diabetes, Istanbul (21.–23. November 2024)', sq: 'DIMER Diabetes 2024, kurs pasuniversitar për diabetin, Stamboll (21–23 nëntor 2024)', fr: 'DIMER Diabetes 2024, cours avancé sur le diabète, Istanbul (21–23 novembre 2024)', ru: 'DIMER Diabetes 2024, курс по диабету для врачей, Стамбул (21–23 ноября 2024)', ar: 'DIMER Diabetes 2024، دورة متقدمة في السكري، إسطنبول (21–23 نوفمبر 2024)' },
      { f: 'dimer-diabetes-2024', tr: 'DIMER Diabetes 2024, İstanbul', en: 'DIMER Diabetes 2024, Istanbul', de: 'DIMER Diabetes 2024, Istanbul', sq: 'DIMER Diabetes 2024, Stamboll', fr: 'DIMER Diabetes 2024, Istanbul', ru: 'DIMER Diabetes 2024, Стамбул', ar: 'DIMER Diabetes 2024، إسطنبول' },
    ],
  },
  {
    key: 'training',
    t: {
      tr: 'Eğitim ve ameliyathane',
      en: 'Training and the operating room',
      de: 'Fortbildung und Operationssaal',
      sq: 'Trajnime dhe salla e operacionit',
      fr: 'Formation et bloc opératoire',
      ru: 'Обучение и операционная',
      ar: 'التدريب وغرفة العمليات',
    },
    items: [
      { f: 'ameliyathane-ekip', tr: 'Ameliyathanede ekiple', en: 'With the team in the operating room', de: 'Mit dem Team im Operationssaal', sq: 'Me ekipin në sallën e operacionit', fr: 'Avec l’équipe au bloc opératoire', ru: 'С командой в операционной', ar: 'مع الفريق في غرفة العمليات' },
      { f: 'cerrahi-egitim-merkezi', tr: 'Cerrahi eğitim merkezinde uygulamalı eğitim', en: 'Hands-on training at a surgical education centre', de: 'Praktisches Training in einem chirurgischen Ausbildungszentrum', sq: 'Trajnim praktik në një qendër arsimimi kirurgjikal', fr: 'Formation pratique dans un centre de formation chirurgicale', ru: 'Практическое обучение в хирургическом учебном центре', ar: 'تدريب عملي في مركز للتعليم الجراحي' },
      { f: 'medtronic-oturum', tr: 'Eğitim toplantısında oturum', en: 'Chairing a session at a training meeting', de: 'Sitzung bei einer Fortbildung', sq: 'Seancë në një takim trajnimi', fr: 'Session lors d’une réunion de formation', ru: 'Заседание на обучающей встрече', ar: 'جلسة خلال اجتماع تدريبي' },
      { f: 'medtronic-egitim-merkezi', tr: 'Eğitim merkezi ziyareti, İstanbul', en: 'Visit to a training centre, Istanbul', de: 'Besuch eines Ausbildungszentrums, Istanbul', sq: 'Vizitë në një qendër trajnimi, Stamboll', fr: 'Visite d’un centre de formation, Istanbul', ru: 'Посещение учебного центра, Стамбул', ar: 'زيارة مركز تدريب، إسطنبول' },
    ],
  },
];

export function mediaItems(locale) {
  return MEDIA_GROUPS.flatMap((g) => g.items.map((x) => ({ src: `/img/media/${x.f}.webp`, thumb: `/img/media/${x.f}-sm.webp`, caption: x[locale] || x.en, group: g.key })));
}

// Photos shown on the homepage teaser
export const MEDIA_HOME = ['ibc-oxford-roportaj', 'ibc-oxford-giris', 'ibc-oxford-oturum', 'ibc-oxford-meslektaslar', 'oxford-gala', 'oxford-christ-church', 'ibc-turkiye-summit-2025', 'medtronic-egitim-merkezi'];
