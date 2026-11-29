// BMI calculator copy (bariatric pages). WHO classes; wording kept non-promissory.
import { tx, withExtra } from '@/lib/tx';
export function bmiValue(h, w) {
  const hm = Number(h) / 100;
  const kg = Number(w);
  if (!(hm >= 1.2 && hm <= 2.3 && kg >= 30 && kg <= 350)) return 0;
  return Math.round((kg / (hm * hm)) * 10) / 10;
}
export function bmiClass(b) {
  if (!b) return null;
  if (b < 18.5) return 0;
  if (b < 25) return 1;
  if (b < 30) return 2;
  if (b < 35) return 3;
  if (b < 40) return 4;
  return 5;
}
export const BMI = {
  tr: {
    eyebrow: 'Vücut kitle indeksi',
    h: 'VKİ hesaplayıcı',
    short: 'VKİ',
    lead: 'Boyunuzu ve kilonuzu girin, vücut kitle indeksinizi hemen görün. VKİ, obezite cerrahisine uygunluk değerlendirmesinde ilk bakılan ölçütlerden biridir.',
    height: 'Boy', weight: 'Kilo', cm: 'cm', kg: 'kg',
    your: 'Vücut kitle indeksiniz',
    empty: 'Sonucu görmek için boy ve kilonuzu girin.',
    classes: ['Zayıf', 'Normal kilo', 'Fazla kilolu', 'Obezite (1. derece)', 'Obezite (2. derece)', 'Morbid obezite (3. derece)'],
    notes: [
      'Bu değer obezite tedavisi aralığının altındadır.',
      'Bu değer normal aralıktadır.',
      'Fazla kilolu aralıktasınız. Ameliyatsız seçenekler için doktorunuzla görüşebilirsiniz.',
      'Bu aralıkta mide balonu gibi ameliyatsız yöntemler veya eşlik eden hastalıklara göre başka seçenekler değerlendirilebilir.',
      'Diyabet, tansiyon veya uyku apnesi gibi eşlik eden hastalıklar varsa obezite cerrahisi için değerlendirilebilirsiniz.',
      'Bu aralıkta obezite cerrahisi için değerlendirilebilirsiniz.',
    ],
    cta: 'Doktor değerlendirmesi isteyin',
    disc: 'VKİ tek başına tedavi kararı için yeterli değildir. Uygunluğa; sağlık geçmişiniz, tahlilleriniz ve muayene sonrası cerrah karar verir.',
  },
  de: {
    eyebrow: 'Body-Mass-Index',
    h: 'BMI-Rechner',
    short: 'BMI',
    lead: 'Geben Sie Größe und Gewicht ein und sehen Sie sofort Ihren BMI. Der BMI ist eines der ersten Kriterien bei der Prüfung, ob eine Adipositas-OP infrage kommt.',
    height: 'Größe', weight: 'Gewicht', cm: 'cm', kg: 'kg',
    your: 'Ihr Body-Mass-Index',
    empty: 'Geben Sie Größe und Gewicht ein, um Ihr Ergebnis zu sehen.',
    classes: ['Untergewicht', 'Normalgewicht', 'Übergewicht', 'Adipositas Grad I', 'Adipositas Grad II', 'Adipositas Grad III'],
    notes: [
      'Dieser Wert liegt unterhalb des Bereichs für eine Adipositas-Behandlung.',
      'Dieser Wert liegt im Normalbereich.',
      'Sie liegen im Bereich Übergewicht. Über nicht-operative Möglichkeiten sprechen Sie am besten mit Ihrer Ärztin oder Ihrem Arzt.',
      'In diesem Bereich kommen z. B. ein Magenballon oder – je nach Begleiterkrankungen – andere Optionen infrage.',
      'Bei Begleiterkrankungen wie Diabetes, Bluthochdruck oder Schlafapnoe kann eine Adipositas-OP geprüft werden.',
      'In diesem Bereich kann eine Adipositas-OP geprüft werden.',
    ],
    cta: 'Ärztliche Bewertung anfragen',
    disc: 'Der BMI allein reicht für eine Behandlungsentscheidung nicht aus. Über die Eignung entscheidet der Chirurg nach Vorgeschichte, Befunden und Untersuchung.',
  },
  en: {
    eyebrow: 'Body mass index',
    h: 'BMI calculator',
    short: 'BMI',
    lead: 'Enter your height and weight to see your body mass index instantly. BMI is one of the first criteria looked at when assessing suitability for weight-loss surgery.',
    height: 'Height', weight: 'Weight', cm: 'cm', kg: 'kg',
    your: 'Your body mass index',
    empty: 'Enter your height and weight to see your result.',
    classes: ['Underweight', 'Healthy weight', 'Overweight', 'Obesity (class I)', 'Obesity (class II)', 'Severe obesity (class III)'],
    notes: [
      'This value is below the range for obesity treatment.',
      'This value is in the healthy range.',
      'You are in the overweight range. Non-surgical options are best discussed with your doctor.',
      'In this range, non-surgical options such as a gastric balloon, or other options depending on related conditions, may be considered.',
      'With related conditions such as diabetes, high blood pressure or sleep apnoea, you may be assessed for weight-loss surgery.',
      'In this range you may be assessed for weight-loss surgery.',
    ],
    cta: 'Request a medical review',
    disc: 'BMI alone is not enough for a treatment decision. Suitability is decided by the surgeon based on your history, tests and examination.',
  },
  es: {
    eyebrow: 'Índice de masa corporal',
    h: 'Calculadora de IMC',
    short: 'IMC',
    lead: 'Introduzca su altura y su peso para ver al instante su índice de masa corporal. El IMC es uno de los primeros criterios que se valoran para la cirugía de la obesidad.',
    height: 'Altura', weight: 'Peso', cm: 'cm', kg: 'kg',
    your: 'Su índice de masa corporal',
    empty: 'Introduzca su altura y su peso para ver el resultado.',
    classes: ['Bajo peso', 'Peso normal', 'Sobrepeso', 'Obesidad (grado I)', 'Obesidad (grado II)', 'Obesidad grave (grado III)'],
    notes: [
      'Este valor está por debajo del rango para el tratamiento de la obesidad.',
      'Este valor está en el rango normal.',
      'Está en el rango de sobrepeso. Lo mejor es hablar de las opciones no quirúrgicas con su médico.',
      'En este rango pueden valorarse opciones no quirúrgicas como el balón gástrico u otras, según las enfermedades asociadas.',
      'Con enfermedades asociadas como diabetes, hipertensión o apnea del sueño, puede valorarse una cirugía de la obesidad.',
      'En este rango puede valorarse una cirugía de la obesidad.',
    ],
    cta: 'Solicitar valoración médica',
    disc: 'El IMC por sí solo no basta para decidir un tratamiento. La idoneidad la decide el cirujano según su historial, sus pruebas y la exploración.',
  },
};

withExtra(BMI);
