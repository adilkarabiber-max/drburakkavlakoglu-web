'use client';

import { createContext, useContext } from 'react';
import { DEFAULT_COUNTRIES } from '@/lib/i18n';

const Ctx = createContext({ countries: DEFAULT_COUNTRIES, wa: '' });

export function SiteConfigProvider({ countries, wa = '', children }) {
  return <Ctx.Provider value={{ countries: countries && countries.length ? countries : DEFAULT_COUNTRIES, wa }}>{children}</Ctx.Provider>;
}

export const useCountries = () => useContext(Ctx).countries;

// WhatsApp number (digits only, e.g. 4917…) from site settings
export const useWhatsApp = () => useContext(Ctx).wa;
