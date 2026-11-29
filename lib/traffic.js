// Traffic channel classification (like GA4 "default channel group"), from the landing URL and the referrer.
export const CHANNELS = {
  organic_search: { label: 'Organik arama', color: '#2E9B62' },
  paid_search: { label: 'Ücretli arama (Ads)', color: '#69D1C7' },
  organic_social: { label: 'Organik sosyal', color: '#5B7BD5' },
  paid_social: { label: 'Ücretli sosyal', color: '#B7791F' },
  ai: { label: 'Yapay zekâ (ChatGPT vb.)', color: '#7C3AED' },
  email: { label: 'E-posta', color: '#0E7490' },
  display: { label: 'Görüntülü reklam', color: '#C2410C' },
  referral: { label: 'Yönlendiren site', color: '#3D4B5C' },
  other_campaign: { label: 'Diğer kampanya', color: '#9AA5B5' },
  direct: { label: 'Doğrudan', color: '#2D6A60' },
};

const SEARCH = /(^|\.)(google\.[a-z.]+|bing\.com|yandex\.[a-z.]+|duckduckgo\.com|yahoo\.[a-z.]+|ecosia\.org|startpage\.com|qwant\.com|baidu\.com|naver\.com|seznam\.cz|search\.brave\.com|web\.de|t-online\.de|gmx\.[a-z]+)$/;
const SOCIAL = /(^|\.)(facebook\.com|fb\.com|fb\.me|instagram\.com|l\.instagram\.com|t\.co|twitter\.com|x\.com|linkedin\.com|lnkd\.in|tiktok\.com|youtube\.com|youtu\.be|pinterest\.[a-z.]+|reddit\.com|snapchat\.com|whatsapp\.com|wa\.me|telegram\.org|t\.me|threads\.net|vk\.com|xing\.com)$/;
const AI = /(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com|perplexity\.ai|gemini\.google\.com|bard\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com|poe\.com|meta\.ai|deepseek\.com|mistral\.ai|grok\.com)$/;
const SOCIAL_SRC = /^(facebook|fb|instagram|ig|meta|tiktok|twitter|x|linkedin|youtube|pinterest|snapchat|reddit|whatsapp|telegram|threads)$/;
const SEARCH_SRC = /^(google|bing|yandex|duckduckgo|yahoo|ecosia|baidu)$/;
const AI_SRC = /^(chatgpt|chatgpt\.com|openai|perplexity|gemini|copilot|claude)$/;

const clean = (v, n = 100) => (v ? String(v).trim().toLowerCase().slice(0, n) : '');

// p: { utm_source, utm_medium, utm_campaign, gclid, gbraid, wbraid, msclkid, fbclid, ttclid, li_fat_id, twclid }, ref: referrer host
export function classify(p = {}, ref = '') {
  const src = clean(p.utm_source);
  const med = clean(p.utm_medium);
  const camp = clean(p.utm_campaign, 150);
  const host = clean(ref, 120).replace(/^www\./, '');
  let channel;

  if (p.gclid || p.gbraid || p.wbraid || p.dclid) channel = 'paid_search';
  else if (p.msclkid) channel = 'paid_search';
  else if (p.ttclid || p.li_fat_id || p.twclid) channel = 'paid_social';
  else if (med) {
    const socialSrc = SOCIAL_SRC.test(src) || SOCIAL.test(host);
    if (/^(cpc|ppc|paid|paidsearch|paid_search|paid-search|sem|search_ads?)$/.test(med)) channel = socialSrc ? 'paid_social' : 'paid_search';
    else if (/^(paid_?social|paid-social|social_?paid|social-paid|cpm|paid_?meta|ads?)$/.test(med)) channel = socialSrc || !src ? 'paid_social' : 'other_campaign';
    else if (/^(display|banner|cpv|video|programmatic)$/.test(med)) channel = 'display';
    else if (/^(e-?mail|newsletter|mail)$/.test(med)) channel = 'email';
    else if (/^(social|social-network|social-media|sm|organic_?social|organic-social)$/.test(med)) channel = 'organic_social';
    else if (/^(organic|seo)$/.test(med)) channel = 'organic_search';
    else if (/^(referral|affiliate|partner|link)$/.test(med)) channel = 'referral';
    else channel = 'other_campaign';
  } else if (src) {
    if (SEARCH_SRC.test(src)) channel = 'organic_search';
    else if (SOCIAL_SRC.test(src)) channel = p.fbclid ? 'organic_social' : 'organic_social';
    else if (AI_SRC.test(src)) channel = 'ai';
    else if (/mail|newsletter/.test(src)) channel = 'email';
    else channel = 'other_campaign';
  } else if (p.fbclid) channel = 'organic_social';
  else if (host) {
    if (AI.test(host)) channel = 'ai';
    else if (SEARCH.test(host)) channel = 'organic_search';
    else if (SOCIAL.test(host)) channel = 'organic_social';
    else channel = 'referral';
  } else channel = 'direct';

  const short = host.replace(/^(l|m|lm|lens|news|mobile)\./, '').replace(/^google\.[a-z.]+$/, 'google').replace(/^(yandex|yahoo)\.[a-z.]+$/, '$1');
  let source = src || short || '';
  if (!source) {
    if (p.gclid || p.gbraid || p.wbraid || p.dclid) source = 'google';
    else if (p.msclkid) source = 'bing';
    else if (p.fbclid) source = 'facebook';
    else if (p.ttclid) source = 'tiktok';
  }
  return { channel, source: source || 'direct', medium: med || null, campaign: camp || null };
}

export function channelLabel(k) {
  return CHANNELS[k]?.label || 'Bilinmiyor';
}
