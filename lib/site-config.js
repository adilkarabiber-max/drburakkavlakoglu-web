// Admin-controlled site configuration (site_settings.locales / .countries). Pure helpers, safe on server and client.
import { LOCALES, DEFAULT_LOCALE, COUNTRY_CODES, DEFAULT_COUNTRIES } from './i18n';

export function localeConfig(settings) {
  const raw = settings?.locales || {};
  let enabled = Array.isArray(raw.enabled) ? LOCALES.filter((l) => raw.enabled.includes(l)) : [...LOCALES];
  if (!enabled.length) enabled = [DEFAULT_LOCALE];
  const def = enabled.includes(raw.default) ? raw.default : enabled.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : enabled[0];
  return { enabled, def };
}

export function enabledCountries(settings) {
  const raw = settings?.countries?.enabled;
  if (!Array.isArray(raw)) return DEFAULT_COUNTRIES;
  const list = COUNTRY_CODES.filter((c) => raw.includes(c));
  return list.length ? list : DEFAULT_COUNTRIES;
}

// Keep only enabled languages in hreflang maps; x-default points at the default language
export function filterLanguages(languages, settings) {
  const { enabled, def } = localeConfig(settings);
  const out = {};
  enabled.forEach((l) => {
    if (languages[l]) out[l] = languages[l];
  });
  if (languages[def]) out['x-default'] = languages[def];
  return out;
}
