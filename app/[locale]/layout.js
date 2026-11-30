import { notFound } from 'next/navigation';
import { LEGAL_KEYS, legalHref } from '@/lib/legal';
import { treatmentHref } from '@/lib/treatments';
import { PROCEDURES, MENU_ORDER, procHref } from '@/lib/procedures';
import Link from 'next/link';
import localFont from 'next/font/local';
import '../site.css';
import Logo from '@/components/Logo';
import Icon from '@/components/Icon';
import MenuCloser from '@/components/MenuCloser';
import Flag from '@/components/Flag';
import { LOCALES, isLocale, getDict, SITE_URL, CATEGORY_KEYS } from '@/lib/i18n';
import { getHome, pageHref, DEFAULT_ADDRESS } from '@/lib/home-content';
import { getSettings, whatsappNumber } from '@/lib/settings';
import { blogLocales, BLOG_TEXT } from '@/lib/blog';
import { cleanTracking, gtmIds } from '@/lib/tracking';
import GoogleTags from '@/components/GoogleTags';
import LiveChat from '@/components/LiveChat';
import Consent, { ConsentLink } from '@/components/Consent';
import SiteEvents from '@/components/SiteEvents';
import { SiteConfigProvider } from '@/components/SiteConfig';
import { localeConfig, enabledCountries } from '@/lib/site-config';
import { tx, withExtra } from '@/lib/tx';

const CC_LABEL = withExtra({ de: 'Cookie-Einstellungen', tr: 'Çerez ayarları', en: 'Cookie settings' });

// Google Sans (OFL) – variable 400–700, Latin + Latin Extended-A (TR/EN/DE)
const googleSans = localFont({
  src: '../fonts/GoogleSans-Variable.woff',
  weight: '400 700',
  style: 'normal',
  variable: '--font-gsans',
  display: 'swap',
});

const LANG_FLAG = { de: 'DE', tr: 'TR', en: 'GB', sq: 'AL', fr: 'FR', ru: 'RU', ar: 'SA' };
const BRAND = 'Prof. Dr. Burak Kavlakoğlu';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// Mobile: fixed scale, no pinch zoom; everything fits the screen width
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: 'cover' };

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  const tr = cleanTracking((await getSettings()).tracking || {});
  return {
    ...(tr.gsc ? { verification: { google: tr.gsc } } : {}),
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: `%s | ${BRAND}` },
    description: d.meta.description,
    openGraph: { siteName: BRAND, locale, type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: BRAND }] },
    twitter: { card: 'summary_large_image', images: ['/og-image.png'] },
    icons: { icon: [{ url: '/icon-64.png', sizes: '64x64', type: 'image/png' }, { url: '/icon-512.png', sizes: '512x512', type: 'image/png' }], apple: '/apple-icon.png' },
  };
}

const LEGAL_LINK = {
  de: { imprint: 'Impressum', privacy: 'Datenschutz', cookies: 'Cookie-Richtlinie' },
  tr: { imprint: 'Künye', privacy: 'Gizlilik ve KVKK', cookies: 'Çerez politikası' },
  en: { imprint: 'Imprint', privacy: 'Privacy policy', cookies: 'Cookie policy' },
};
withExtra(LEGAL_LINK);

export default async function SiteLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const h = getHome(locale);
  const settings = await getSettings();
  const hasBlog = (await blogLocales()).includes(locale);
  const inquiryHref = `/${locale}/${d.inquiryPath}`;
  const aboutHref = pageHref(locale, 'about');
  const contactHref = pageHref(locale, 'contact');
  const wa = whatsappNumber(settings);
  const phone = settings.contact?.phone || '';
  const email = settings.contact?.email || '';
  const address = settings.contact?.address || DEFAULT_ADDRESS;
  const faqHref = pageHref(locale, 'faq');
  const social = settings.social || {};
  const socialLinks = ['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin'].filter((k) => typeof social[k] === 'string' && social[k].startsWith('https://'));
  // Always-visible buttons; links come from site_settings (social.facebook / social.instagram / contact.whatsapp) once entered
  const link = (k) => (typeof social[k] === 'string' && social[k].startsWith('https://') ? social[k] : '#');
  const socialButtons = [
    { k: 'instagram', label: 'Instagram', href: link('instagram') },
    { k: 'facebook', label: 'Facebook', href: link('facebook') },
    { k: 'youtube', label: 'YouTube', href: link('youtube') },
    { k: 'tiktok', label: 'TikTok', href: link('tiktok') },
    { k: 'whatsapp', label: 'WhatsApp', href: wa ? `https://wa.me/${wa}` : '#' },
  ].filter((b) => b.href !== '#');

  const { enabled: activeLocales } = localeConfig(settings);
  const countries = enabledCountries(settings);
  const tracking = cleanTracking(settings.tracking || {});
  const trackingActive = !!(tracking.ga4 || gtmIds(tracking).length || tracking.gads || tracking.meta);

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: BRAND,
    url: SITE_URL,
    ...(phone ? { telephone: phone } : {}),
    address: { '@type': 'PostalAddress', streetAddress: 'Vital Fulya Plaza, Teşvikiye Mh.', addressLocality: 'Şişli, İstanbul', addressCountry: 'TR' },
    availableLanguage: ['tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar'],
    ...(socialLinks.length ? { sameAs: socialLinks.map((k) => social[k]) } : {}),
  };

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={googleSans.variable}>
      <GoogleTags tracking={tracking} />
      <body>
        {gtmIds(tracking).length ? (
          <noscript>
            {gtmIds(tracking).map((id) => (
              <iframe key={id} src={`https://www.googletagmanager.com/ns.html?id=${id}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="GTM" />
            ))}
          </noscript>
        ) : null}
        {/^\d{8,20}$/.test(String(tracking?.meta || '')) ? (
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img height="1" width="1" style={{ display: 'none' }} alt="" src={`https://www.facebook.com/tr?id=${tracking.meta}&ev=PageView&noscript=1`} />
          </noscript>
        ) : null}
        <SiteConfigProvider countries={countries} wa={wa}>
        <a href="#main" className="skip">Skip to content</a>

        <header className="hdr">
          <div className="wrap hdr-in">
            <Link href={`/${locale}`} aria-label={BRAND} className="hdr-logo">
              <Logo height={38} />
            </Link>
            <nav className="mainnav hide-m" aria-label="Main">
              <div className="mega">
                <button type="button" className="mega-btn" aria-haspopup="true">
                  {h.nav.treatments}
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                <div className="mega-panel">
                  <div className="mega-grid">
                    {MENU_ORDER.map((k) => (
                      <div key={k} className="mega-col">
                        <Link href={treatmentHref(locale, k)} className="mega-cat">
                          <span className="mega-icon"><Icon name={k} size={20} /></span>
                          <strong>{d.treatments[k].n}</strong>
                        </Link>
                        <ul className="mega-procs">
                          {PROCEDURES[k].map((p) => (
                            <li key={p.key}><Link href={procHref(locale, k, p.key)}>{p[locale].name}</Link></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <Link href={inquiryHref} className="mega-promo">
                    <strong>{h.banner.h}</strong>
                    <span>{h.banner.p}</span>
                    <span className="mega-promo-cta">{h.banner.btn} <Icon name="arrow" size={16} /></span>
                  </Link>
                </div>
              </div>
              <Link href={aboutHref}>{h.nav.about}</Link>
              <Link href={faqHref}>{h.nav.faq}</Link>
              {hasBlog ? <Link href={`/${locale}/blog`}>{BLOG_TEXT[locale].nav}</Link> : null}
              <Link href={inquiryHref}>{h.nav.ask}</Link>
            </nav>
            <div className="hdr-right">
              {activeLocales.length > 1 ? (
              <details className="langmenu">
                <summary aria-label="Language">
                  <Flag code={LANG_FLAG[locale]} width={20} /> {locale.toUpperCase()}
                  <svg className="lang-caret" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </summary>
                <ul>
                  {activeLocales.map((l) => (
                    <li key={l}>
                      <Link href={`/${l}`} hrefLang={l} aria-current={l === locale ? 'true' : undefined}>
                        <Flag code={LANG_FLAG[l]} width={20} /> {getDict(l).langName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
              ) : null}
              <Link href={contactHref} className="btn btn--light hdr-cta hide-s">{h.nav.contact} <Icon name="arrow" size={15} /></Link>
              <details className="mnav">
                <summary aria-label="Menu">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
                </summary>
                <div className="mnav-panel">
                  <span className="eyebrow">{h.nav.treatments}</span>
                  {MENU_ORDER.map((k) => (
                    <details key={k} className="mnav-cat">
                      <summary>{d.treatments[k].n}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></summary>
                      <div className="mnav-sub">
                        <Link href={treatmentHref(locale, k)}>{d.treatments[k].n}</Link>
                        {PROCEDURES[k].map((p) => (
                          <Link key={p.key} href={procHref(locale, k, p.key)}>{p[locale].name}</Link>
                        ))}
                      </div>
                    </details>
                  ))}
                  <hr />
                  <Link href={aboutHref}>{h.nav.about}</Link>
                  <Link href={faqHref}>{h.nav.faq}</Link>
                  {hasBlog ? <Link href={`/${locale}/blog`}>{BLOG_TEXT[locale].nav}</Link> : null}
                  <Link href={inquiryHref}>{h.nav.ask}</Link>
                  <Link href={contactHref} className="btn btn--dark btn--block">{h.nav.contact}</Link>
                </div>
              </details>
            </div>
          </div>
        </header>
        <MenuCloser />

        <main id="main">{children}</main>

        <footer className="ftr">
          <div className="wrap">
            <div className="ftr-top">
              <div className="stack">
                <Link href={`/${locale}`} aria-label="Prof. Dr. Burak Kavlakoğlu"><Logo height={64} className="logo--ftr" /></Link>
                <div className="stack-sm">
                  <span className="ftr-label">{h.footer.social}</span>
                  <div className="social">
                    {socialButtons.map((b) => (
                      <a key={b.k} href={b.href} className={`social-btn social-btn--${b.k}`} aria-label={b.label} {...(b.href !== '#' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        <Icon name={b.k} size={20} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className="ftr-actions">
                {phone ? (
                  <a className="btn btn--outlineLight" href={`tel:${phone.replace(/\s/g, '')}`}>
                    <Icon name="phone" size={18} /> {h.footer.call}
                  </a>
                ) : null}
                {email ? (
                  <a className="btn btn--outlineLight" href={`mailto:${email}`}>
                    <Icon name="mail" size={18} /> {h.footer.mail}
                  </a>
                ) : null}
                <Link className="btn btn--light" href={inquiryHref}>{d.nav.cta}</Link>
              </div>
            </div>

            <div className="ftr-grid">
              <div className="stack">
                <strong>{h.footer.links}</strong>
                <Link href={aboutHref}>{h.nav.about}</Link>
                <Link href={faqHref}>{h.nav.faq}</Link>
                {hasBlog ? <Link href={`/${locale}/blog`}>{BLOG_TEXT[locale].nav}</Link> : null}
                <Link href={inquiryHref}>{h.nav.ask}</Link>
                <Link href={contactHref}>{h.nav.contact}</Link>
              </div>
              <div className="stack">
                <strong>{h.footer.treatments}</strong>
                {CATEGORY_KEYS.map((k) => (
                  <Link key={k} href={treatmentHref(locale, k)}>{d.treatments[k].n}</Link>
                ))}
              </div>
              <div className="stack">
                <strong>{h.nav.contact}</strong>
                <span className="ftr-text">{address}</span>
                {phone ? <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a> : null}
                {email ? <a href={`mailto:${email}`}>{email}</a> : null}
              </div>
              <div className="stack">
                <strong>{h.footer.legal}</strong>
                {LEGAL_KEYS.map((k) => (
                  <Link key={k} href={legalHref(locale, k)}>{LEGAL_LINK[locale][k]}</Link>
                ))}
                {trackingActive ? <ConsentLink label={CC_LABEL[locale]} /> : null}
              </div>
            </div>

            <div className="ftr-bottom">
              <span>© {new Date().getFullYear()} {BRAND}</span>
            </div>
            <p className="ftr-facil">{d.footer.facil}</p>
          </div>
        </footer>

        <SiteEvents />
        <Consent locale={locale} tracking={trackingActive ? tracking : null} privacyHref={legalHref(locale, 'privacy')} />

        {/* Floating quick actions (left) + WhatsApp (right) */}
        <nav className="sidetabs" aria-label="Quick actions">
          <Link href={inquiryHref} className="sidetab">
            <Icon name="doctor" size={20} />
            <span>{h.side.ask}</span>
          </Link>
          <Link href={contactHref} className="sidetab">
            <Icon name="mail" size={20} />
            <span>{h.side.contact}</span>
          </Link>
          {wa ? (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="sidetab sidetab--wa" data-ev="sidetab">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/whatsapp.webp" alt="" width="22" height="22" />
              <span>WhatsApp</span>
            </a>
          ) : null}
          {phone ? (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="sidetab">
              <Icon name="phone" size={20} />
              <span>{h.side.call}</span>
            </a>
          ) : null}
        </nav>
        <LiveChat locale={locale} topics={CATEGORY_KEYS.map((k) => d.treatments[k].n)} wa={wa} />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        </SiteConfigProvider>
      </body>
    </html>
  );
}
