// Google Tag Manager + GA4 in <head>, with Consent Mode v2 decided by the visitor's country (esv_cc cookie set in middleware):
// Everyone (KVKK + GDPR): "denied" until the cookie banner is accepted. Meta Pixel runs in revoked mode until then.
import { gtmIds } from '@/lib/tracking';

export default function GoogleTags({ tracking }) {
  const gtms = gtmIds(tracking || {});
  const pixel = /^\d{8,20}$/.test(String(tracking?.meta || '')) ? tracking.meta : '';
  if (!gtms.length && !tracking?.ga4 && !tracking?.gads && !pixel) return null;
  const gtagId = tracking.ga4 || tracking.gads;
  return (
    <head>
      {/* Tag Manager + Consent Mode v2. EU/EEA/UK/CH visitors: "denied" until they accept the cookie banner;
          everyone else (e.g. Türkiye): full measurement, no banner. The inline script sets the defaults; the standard async GTM/gtag tags follow it. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var w=window,d=document;w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments);};var m=d.cookie.match(/(?:^|; )esv_cc=([A-Z]{2})/),cc=m?m[1]:'',strict=true,c=null;try{c=localStorage.getItem('esv-consent-v1');}catch(e){}var g=(c==='yes'||(!strict&&c!=='no'))?'granted':'denied';w.gtag('consent','default',{ad_storage:g,analytics_storage:g,ad_user_data:g,ad_personalization:g,functionality_storage:'granted',security_storage:'granted',wait_for_update:500});w.gtag('js',new Date());${gtms.length ? `w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});` : ''}${tracking.ga4 ? `w.__esvG=true;w.gtag('config','${tracking.ga4}');` : ''}${tracking.gads ? `w.__esvG=true;w.gtag('config','${tracking.gads}');` : ''}})();`,
        }}
      />
      {/* Standard Google snippets, right after the consent defaults above (defer keeps them after the consent defaults; React would hoist async ones above it) */}
      {gtms.map((id) => <script key={id} defer src={`https://www.googletagmanager.com/gtm.js?id=${id}`} />)}
      {gtagId ? <script defer src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} /> : null}
      {/* Meta Pixel Code (standard snippet, loads on every page view) */}
      {pixel ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
var c=null;try{c=localStorage.getItem('esv-consent-v1');}catch(e){}
if(c!=='yes'){fbq('consent','revoke');}else{window.__esvF=true;}
fbq('init', '${pixel}');
fbq('track', 'PageView');`,
          }}
        />
      ) : null}
      {/* End Meta Pixel Code */}
    </head>
  );
}
