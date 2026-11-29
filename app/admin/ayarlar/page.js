import { isAdmin, canDelete } from '@/lib/roles';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff, formatDate } from '@/lib/admin';
import { toggleMaintenance, saveLocales, saveCountries, saveContact, saveCompany } from './actions';
import CountryPicker from '@/components/admin/CountryPicker';
import Flag from '@/components/Flag';
import { DIAL, COUNTRY_CODES, COUNTRY_TOP } from '@/lib/i18n';
import { localeConfig, enabledCountries } from '@/lib/site-config';
import { countryName } from '@/lib/audiences';

export const dynamic = 'force-dynamic';

const SECTIONS = [
  ['iletisim', 'İletişim bilgileri', 'Telefon, WhatsApp, sosyal medya, yorumlar'],
  ['yasal', 'Yasal bilgiler', 'Künye, gizlilik ve çerez sayfalarındaki firma bilgileri'],
  ['bakim', 'Bakım modu', 'Siteyi geçici olarak kapat'],
  ['diller', 'Site dilleri', 'Dilleri aç / kapat'],
  ['ulkeler', 'Ülke kodları', 'Formlardaki ülke listesi'],
];
const LANGS = [['tr', 'Türkçe'], ['en', 'İngilizce'], ['de', 'Almanca'], ['sq', 'Arnavutça'], ['fr', 'Fransızca']];
const LANG_FLAG = { de: 'DE', tr: 'TR', en: 'GB', es: 'ES', fr: 'FR' };
const SOON = [['fr', 'Fransızca']];

export default async function Settings({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  const isDev = canDelete(profile?.role);
  const sections = SECTIONS.filter(([k]) => k !== 'bakim' || isDev);
  const b = sections.some(([k]) => k === sp.b) ? sp.b : 'iletisim';
  if (!(profile?.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="settings">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data: rows } = await supabase.from('site_settings').select('key, value').in('key', ['maintenance', 'locales', 'countries', 'contact', 'social', 'reviews', 'company']);
  const cfg = {};
  (rows || []).forEach((r) => (cfg[r.key] = r.value || {}));
  const m = cfg.maintenance || {};
  const c = cfg.contact || {};
  const so = cfg.social || {};
  const co = cfg.company || {};
  const rv = cfg.reviews || {};
  const loc = localeConfig(cfg);
  const ccOn = enabledCountries(cfg);
  const ccItems = [...COUNTRY_TOP, ...COUNTRY_CODES.filter((c) => !COUNTRY_TOP.includes(c)).sort((a, b) => countryName(a).localeCompare(countryName(b), 'tr'))].map((c) => ({ code: c, name: c === 'XK' ? 'Kosova' : countryName(c), dial: DIAL[c] }));
  const on = !!m.enabled;

  return (
    <Shell profile={profile} active="settings">
      <div className="page-head">
        <div>
          <span className="eyebrow">Ayarlar</span>
          <h1 className="h1">{SECTIONS.find(([k]) => k === b)[1]}</h1>
        </div>
      </div>
      <nav className="subnav" aria-label="Ayar bölümleri">
        {sections.map(([k, l, d]) => (
          <Link key={k} href={`/admin/ayarlar?b=${k}`} className={b === k ? 'subnav-i subnav-i--on' : 'subnav-i'} aria-current={b === k ? 'page' : undefined}>
            <strong>{l}{k === 'bakim' && on ? <span className="nv-count nv-count--warn" style={{ marginLeft: 8 }}>Açık</span> : null}</strong>
            <small>{d}</small>
          </Link>
        ))}
      </nav>

      {sp.acik ? <p className="note-ok" role="status">Bakım modu açıldı. Ziyaretçiler en geç 30 saniye içinde bakım sayfasını görür.</p> : null}
      {sp.kapali ? <p className="note-ok" role="status">Bakım modu kapatıldı. Site en geç 30 saniye içinde yeniden yayında.</p> : null}
      {sp.ok ? <p className="note-ok" role="status">Bakım mesajı kaydedildi.</p> : null}
      {sp.iletisimok ? <p className="note-ok" role="status">İletişim bilgileri kaydedildi. Sitede en geç 1 dakika içinde görünür.</p> : null}
      {{ tel: 'Telefon numarası geçersiz.', wa: 'WhatsApp numarası ülke koduyla girilmeli (ör. +905531234567).', mail: 'E-posta adresi geçersiz.', url: 'Bağlantılardan biri geçerli bir adres değil.' }[sp.hata] ? (
        <p className="form-error" role="alert">{{ tel: 'Telefon numarası geçersiz.', wa: 'WhatsApp numarası ülke koduyla girilmeli (ör. +905531234567).', mail: 'E-posta adresi geçersiz.', url: 'Bağlantılardan biri geçerli bir adres değil.' }[sp.hata]}</p>
      ) : null}
      {sp.dilok ? <p className="note-ok" role="status">Dil ayarları kaydedildi. Sitede en geç 1 dakika içinde geçerli olur.</p> : null}
      {sp.ulkeok ? <p className="note-ok" role="status">Ülke listesi kaydedildi. Formlarda en geç 1 dakika içinde güncellenir.</p> : null}
      {sp.hata === 'dil' ? <p className="form-error" role="alert">En az bir dil açık olmalı.</p> : sp.hata === 'ulke' ? <p className="form-error" role="alert">En az bir ülke açık olmalı.</p> : sp.hata === '1' ? <p className="form-error" role="alert">Kaydedilemedi. Lütfen tekrar deneyin.</p> : null}


      {b === 'iletisim' ? (
        <>
      <section className="card" id="iletisim">
        <h2 className="h2">İletişim bilgileri</h2>
        <p className="hint">Sitede üst menü, footer, iletişim sayfası, WhatsApp butonu ve bakım sayfasında gösterilir. Boş bırakılan alan sitede görünmez.</p>
        <form action={saveContact} className="stack">
          <div className="form-grid">
            <label className="field">Telefon<input className="inp" name="phone" defaultValue={c.phone || ''} placeholder="+90 553 771 78 10" maxLength={40} inputMode="tel" /></label>
            <label className="field">WhatsApp numarası<input className="inp" name="whatsapp" defaultValue={c.whatsapp || ''} placeholder="+905537717810" maxLength={30} inputMode="tel" /><span className="hint">Ülke koduyla, boşluksuz. Sağ alttaki WhatsApp butonu bu numaraya gider.</span></label>
            <label className="field">E-posta<input className="inp" type="email" name="email" defaultValue={c.email || ''} placeholder="info@drburakkavlakoglu.com" maxLength={160} /></label>
            <label className="field">Adres<input className="inp" name="address" defaultValue={c.address || ''} placeholder="Şişli, İstanbul" maxLength={200} /></label>
          </div>
          <h3 className="h2" style={{ fontSize: 14 }}>Sosyal medya</h3>
          <div className="form-grid">
            {[['instagram', 'Instagram', 'https://instagram.com/...'], ['facebook', 'Facebook', 'https://facebook.com/...'], ['youtube', 'YouTube', 'https://youtube.com/...'], ['linkedin', 'LinkedIn', 'https://linkedin.com/company/esviora']].map(([k, l, ph]) => (
              <label key={k} className="field">{l}<input className="inp" name={k} defaultValue={so[k] || ''} placeholder={ph} maxLength={300} /></label>
            ))}
          </div>
          <h3 className="h2" style={{ fontSize: 14 }}>Yorum puanları</h3>
          <p className="hint" style={{ marginTop: -8 }}>Sitedeki Google ve Trustpilot rozetleri. Puanı ve yorum sayısını profilinizde gördüğünüz gibi girin.</p>
          <div className="form-grid form-grid--3">
            {[['google', 'Google'], ['trustpilot', 'Trustpilot']].map(([k, l]) => (
              <div key={k} className="contents">
                <label className="field">{l} profil bağlantısı<input className="inp" name={`${k}_url`} defaultValue={rv[`${k}_url`] || ''} maxLength={300} /></label>
                <label className="field">{l} puanı<input className="inp" name={`${k}_rating`} defaultValue={rv[`${k}_rating`] ?? ''} placeholder="4.8" inputMode="decimal" maxLength={4} /></label>
                <label className="field">{l} yorum sayısı<input className="inp" name={`${k}_count`} defaultValue={rv[`${k}_count`] ?? ''} placeholder="119" inputMode="numeric" maxLength={7} /></label>
              </div>
            ))}
          </div>
          <div><button className="btn btn--primary" type="submit">İletişim bilgilerini kaydet</button></div>
        </form>
      </section>
        </>
      ) : null}
      {b === 'yasal' ? (
      <section className="card" id="yasal">
        <h2 className="h2">Yasal bilgiler</h2>
        <p className="hint">Künye (Impressum), Gizlilik ve Çerez sayfalarında gösterilir. Telefon ve e-posta İletişim bilgilerinden alınır. Boş bırakılan alan sayfada görünmez. Almanya'ya hitap eden siteler için Impressum'da ticari unvan, tam adres, yetkili kişi ve vergi/sicil bilgisi yasal olarak zorunludur.</p>
        {sp.yasalok ? <p className="note-ok" role="status">Kaydedildi. Sitede en geç 1 dakika içinde görünür.</p> : null}
        <form action={saveCompany} className="stack">
          <div className="form-grid">
            {[
              ['name', 'Ticari unvan', 'Örn. … Sağlık ve Turizm Ltd. Şti.'],
              ['representative', 'Yetkili kişi (şirket müdürü)', 'Ad Soyad'],
              ['address', 'Tam adres', 'Mahalle, cadde, no, ilçe, il, posta kodu, Türkiye'],
              ['tax_office', 'Vergi dairesi', ''],
              ['tax_no', 'Vergi numarası', ''],
              ['mersis', 'MERSİS numarası', ''],
              ['trade_register', 'Ticaret sicil (müdürlük ve no)', ''],
              ['tursab_no', 'TÜRSAB belge numarası', ''],
              ['health_licence', 'Sağlık turizmi yetki belgesi no', ''],
              ['eu_rep', 'AB temsilcisi (varsa, tek satır)', 'Ad, adres – GDPR md. 27'],
            ].map(([k, l, ph]) => (
              <label key={k} className="field">{l}<input className="inp" name={k} defaultValue={co[k] || ''} placeholder={ph} maxLength={240} /></label>
            ))}
          </div>
          <div><button className="btn btn--primary" type="submit">Yasal bilgileri kaydet</button></div>
          <p className="hint">Sayfalar: <a href="/de/impressum" target="_blank" rel="noopener noreferrer">Impressum</a> · <a href="/de/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutz</a> · <a href="/tr/gizlilik-ve-kvkk" target="_blank" rel="noopener noreferrer">KVKK</a> · <a href="/de/cookie-richtlinie" target="_blank" rel="noopener noreferrer">Cookie-Richtlinie</a></p>
        </form>
      </section>
      ) : null}
      {b === 'bakim' ? (
        <>
      <section className={`card maint${on ? ' maint--on' : ''}`}>
        <div className="maint-row">
          <span className={`maint-ic${on ? ' maint-ic--on' : ''}`} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a4 4 0 00-5.3 5.3L3.5 17.5a1.8 1.8 0 002.5 2.5l5.9-5.9a4 4 0 005.3-5.3l-2.4 2.4-2.3-.6-.6-2.3z" /></svg>
          </span>
          <div className="maint-txt">
            <h2 className="h2">Bakım modu</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {on
                ? 'AÇIK – ziyaretçiler sitenin yerine bakım sayfasını görüyor. Panelde giriş yapmış olduğunuz için siz siteyi normal görürsünüz.'
                : 'KAPALI – site herkese açık.'}
            </p>
            {m.changed_at ? <p className="hint" style={{ marginTop: 6 }}>Son değişiklik: {formatDate(m.changed_at)}{m.changed_by ? ` · ${m.changed_by}` : ''}</p> : null}
          </div>
          <form action={toggleMaintenance}>
            <input type="hidden" name="enabled" value={on ? '0' : '1'} />
            <button type="submit" className={on ? 'btn btn--primary' : 'btn btn--gold'}>{on ? 'Bakım modunu kapat' : 'Bakım modunu aç'}</button>
          </form>
        </div>
        <p className="hint">Bakım modunda yönetim paneli ve form/API adresleri çalışmaya devam eder; arama motorlarına geçici bakım (503) bildirilir, sıralamanız etkilenmez.</p>
        <a className="back" href="/bakim?l=tr" target="_blank" rel="noopener noreferrer">Bakım sayfasını önizle ↗</a>
      </section>

        </>
      ) : null}
      {b === 'diller' ? (
        <>
      <section className="card" id="diller">
        <h2 className="h2">Site dilleri</h2>
        <p className="hint">Kapatılan dilin sayfaları ziyaretçileri varsayılan dile yönlendirir; dil menüsünden, site haritasından ve hreflang etiketlerinden çıkar.</p>
        <form action={saveLocales} className="stack-sm">
          <div className="lang-grid">
            {LANGS.map(([l, name]) => (
              <div key={l} className={`lang-card${loc.enabled.includes(l) ? ' lang-card--on' : ''}`}>
                <div className="lang-top"><Flag code={LANG_FLAG[l]} width={34} /><span><strong>{name}</strong><small className="muted">/{l}</small></span></div>
                <label className="check"><input type="checkbox" name={`loc_${l}`} defaultChecked={loc.enabled.includes(l)} /> Sitede açık</label>
                <label className="check"><input type="radio" name="default" value={l} defaultChecked={loc.def === l} /> Varsayılan dil</label>
              </div>
            ))}
            {SOON.map(([l, name]) => (
              <div key={l} className="lang-card lang-card--soon" aria-disabled="true">
                <div className="lang-top"><Flag code={LANG_FLAG[l]} width={34} /><span><strong>{name}</strong><small className="muted">/{l}</small></span><span className="chip chip--gold" style={{ marginLeft: 'auto' }}>Yakında</span></div>
                <label className="check"><input type="checkbox" disabled /> Sitede açık</label>
                <p className="hint" style={{ margin: 0 }}>Çeviriler hazırlanınca açılabilecek.</p>
              </div>
            ))}
          </div>
          <div><button className="btn btn--primary" type="submit">Dilleri kaydet</button></div>
        </form>
      </section>
        </>
      ) : null}
      {b === 'ulkeler' ? (
        <>
      <section className="card" id="ulkeler">
        <h2 className="h2">Ülke kodları</h2>
        <p className="hint">Formlardaki telefon ülke kodu listesinde ve "Yaşadığınız ülke" seçiminde hangi ülkelerin görüneceğini seçin. Almanya, Avusturya, İsviçre, Hollanda, İngiltere ve Türkiye açıksa listenin başında gösterilir.</p>
        <form action={saveCountries} className="stack-sm">
          <CountryPicker items={ccItems} initial={ccOn} />
          <div><button className="btn btn--primary" type="submit">Ülke listesini kaydet</button></div>
        </form>
      </section>
        </>
      ) : null}
    </Shell>
  );
}
