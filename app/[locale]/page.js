import { notFound } from 'next/navigation';
import { isLocale, getDict, LOCALES } from '@/lib/i18n';
import { getHome, residenceOptions } from '@/lib/home-content';
import { getSettings, whatsappNumber } from '@/lib/settings';
import { withSeo } from '@/lib/seo';
import { formProps, Hero, Treatments, WhyUs, Journey, Testimonials, Stats, Quality, ContactV, BeforeAfter, BlogTeaser, VideoSection, MediaTeaser } from '@/components/Sections';
import BmiCalculator from '@/components/BmiCalculator';
import { BMI } from '@/lib/bmi';
import { listCases } from '@/lib/before-after';
import { listPosts } from '@/lib/blog';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  const meta = {
    title: { absolute: d.meta.title },
    description: d.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
  };
  return withSeo(meta, `/${locale}`, await getSettings());
}

// Section order: what (hero, treatments) → why → how (journey) → proof (numbers, quality) → act (contact)
export default async function Home({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const h = getHome(locale);
  const settings = await getSettings();
  const wa = whatsappNumber(settings);
  const fp = formProps(locale, d, h, residenceOptions(locale));
  const [cases, posts] = await Promise.all([listCases(locale), listPosts(locale, 3)]);

  return (
    <>
      <Hero d={d} h={h} fp={fp} settings={settings} />
      <WhyUs locale={locale} h={h} />
      <Treatments locale={locale} d={d} h={h} />
      <Testimonials locale={locale} h={h} settings={settings} />
      <VideoSection locale={locale} />
      <Stats locale={locale} h={h} settings={settings} />
      <Quality h={h} />
      <MediaTeaser locale={locale} />
      <BmiCalculator L={BMI[locale]} />
      <BeforeAfter locale={locale} d={d} cases={cases} />
      <BlogTeaser locale={locale} d={d} posts={posts} />
      <ContactV locale={locale} d={d} h={h} fp={fp} settings={settings} wa={wa} />
    </>
  );
}
