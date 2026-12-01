// Admin integration pages (sidebar "Entegrasyonlar"). Values live in site_settings.tracking.
export const INTEGRATIONS = [
  {
    slug: 'google-ads', secure: true, title: 'Google Ads', logo: '/logos/int/google-ads.svg', open: 'https://ads.google.com/',
    fields: [
      { name: 'gads_tag', label: 'Google Ads etiketi (Tag Manager kimliği)', ph: 'GTM-XXXXXXX veya kodun tamamı' },
      { name: 'gads', label: 'Google Ads Dönüşüm Kimliği (Tag Manager kullanmıyorsanız)', ph: 'AW-123456789' },
      { name: 'gads_label', label: 'Dönüşüm etiketi (Tag Manager kullanmıyorsanız)', ph: 'AbCdEf123' },
    ],
    note: 'Sitedeki bir form veya canlı destek başarıyla gönderildiğinde dönüşüm sayılır. İki yol var: kimlik ve etiketi buraya girin ya da Tag Manager’da "generate_lead" tetikleyicisiyle Google Ads dönüşüm etiketi kurun ve etiketin kimliğini ilk alana girin. İkisini birden kullanmayın.',
  },
  {
    slug: 'meta', secure: true, title: 'Meta (Pixel)', logo: '/logos/int/meta.svg', open: 'https://business.facebook.com/events_manager2',
    fields: [{ name: 'meta', label: 'Meta Pixel Kimliği', ph: '123456789012345' }],
    note: 'Sayfa görüntüleme ve form gönderildiğinde "Lead" olayı gönderilir; tedavi bilgisi gönderilmez. Pixel her sayfada yüklenir, ziyaretçi çerez onayı verene kadar veri göndermez. Dönüşüm API’si (CAPI): Vercel’de META_CAPI_TOKEN ortam değişkeni tanımlıysa form başvuruları sunucudan da (aynı olay kimliğiyle, tekrar sayılmadan) Meta’ya iletilir.',
  },
  {
    slug: 'google-analytics', secure: true, title: 'Google Analytics', logo: '/logos/int/google-analytics.svg', open: 'https://analytics.google.com/',
    fields: [
      { name: 'gtm', label: 'Google Tag Manager kimliği', ph: 'GTM-XXXXXXX (birden fazlaysa virgülle: GTM-AAA,GTM-BBB)' },
      { name: 'ga4', label: 'GA4 Ölçüm Kimliği', ph: 'G-XXXXXXXXXX' },
    ],
    note: 'GA4 sitede doğrudan çalışır; Tag Manager içine ayrıca GA4 / Google etiketi eklemeyin, yoksa ziyaretler iki kez sayılır. Türkiye ve AB dışı ziyaretçilerde ölçüm hemen başlar; AB, İngiltere ve İsviçre’de çerez bandında onay verilince tam ölçüme geçer. Form gönderildiğinde "generate_lead" olayı gönderilir.',
  },
  {
    slug: 'search-console', secure: true, title: 'Search Console', logo: '/logos/int/search-console.svg', open: 'https://search.google.com/search-console',
    fields: [{ name: 'gsc', label: 'Doğrulama kodu (meta etiketi yöntemi – isteğe bağlı)', ph: 'abc123… veya <meta name="google-site-verification" …> etiketinin tamamı' }],
    verifiedFile: 'googledf6e4838b09eba76.html',
    note: 'Site, HTML dosyası yöntemiyle doğrulandı (googledf6e4838b09eba76.html sitede yayında). Bu dosya silinmemeli. Meta etiketi yöntemi ayrıca gerekmez; doğrulama etiketi çerez kullanmaz, onay gerektirmez.',
  },
];

export const findIntegration = (slug) => INTEGRATIONS.find((i) => i.slug === slug);
export const isConnected = (it, v = {}) => !!it.verifiedFile || it.fields.some((f) => f.name !== 'gads_label' && v[f.name]);
