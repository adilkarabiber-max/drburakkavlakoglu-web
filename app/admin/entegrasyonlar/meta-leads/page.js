import { isAdmin } from '@/lib/roles';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import CopyButton from '@/components/admin/CopyButton';
import { getStaff } from '@/lib/admin';
import { rotateSheetToken, saveSheetMap } from './actions';
import { canDelete } from '@/lib/roles';

export const dynamic = 'force-dynamic';

const ENDPOINT = `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co'}/functions/v1/sheet-import`;

const script = (token) => `// Kavlakoğlu — Meta lead formu → CRM aktarımı
// Kurulum: bu kodu yapıştırın, üstten "kur" fonksiyonunu seçip bir kez Çalıştır'a basın.
const ENDPOINT = '${ENDPOINT}';
const TOKEN = '${token}';

function kur() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('gonder').timeBased().everyMinutes(5).create();
  gonder();
}

function gonder() {
  const props = PropertiesService.getScriptProperties();
  SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sh) {
    const key = 'son_' + sh.getSheetId();
    const last = sh.getLastRow();
    if (last < 1 || sh.getLastColumn() < 1) return;
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    // Sütun başlıklarını (sadece başlık, veri değil) panele bildir: eşleme ekranında görünür
    const hk = 'baslik_' + sh.getSheetId();
    const hs = JSON.stringify(head);
    if (props.getProperty(hk) !== hs) {
      const hr = UrlFetchApp.fetch(ENDPOINT, {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ token: TOKEN, sheet: sh.getName(), headers: head.map(String), rows: [] }),
      });
      if (hr.getResponseCode() === 200) props.setProperty(hk, hs);
    }
    if (last < 2) return;
    const done = Number(props.getProperty(key) || 1);
    if (last <= done) return;
    const vals = sh.getRange(done + 1, 1, last - done, head.length).getDisplayValues();
    for (let i = 0; i < vals.length; i += 200) {
      const rows = vals.slice(i, i + 200).map(function (r) {
        const o = {};
        head.forEach(function (h, j) { if (h) o[String(h)] = r[j]; });
        return o;
      });
      const res = UrlFetchApp.fetch(ENDPOINT, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ token: TOKEN, sheet: sh.getName(), rows: rows }),
        muteHttpExceptions: true,
      });
      if (res.getResponseCode() !== 200) { console.error(res.getContentText()); return; }
      props.setProperty(key, String(done + i + rows.length));
    }
  });
}
`;

const TARGET_LABEL = {
  auto: 'Otomatik algıla',
  question: 'Soru-cevap olarak göster',
  full_name: 'Ad Soyad',
  first_name: 'Ad',
  last_name: 'Soyad',
  phone: 'Telefon',
  email: 'E-posta',
  treatment: 'İlgilendiği tedavi',
  period: 'Planlanan tarih',
  country: 'Yaşadığı ülke',
  note: 'Not / mesaj',
  consent: 'Sağlık verisi onayı',
  ignore: 'Yok say (aktarma)',
};
const SYSTEM = /^(id|lead_id|created_time|ad_id|ad_name|adset_id|adset_name|campaign_id|campaign_name|form_id|form_name|is_organic|platform|lead_status)$/;

const fmt = (d) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(d));

export default async function MetaLeads({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="int-meta-leads">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'meta_sheet').maybeSingle();
  const v = data?.value || {};
  const code = script(v.token || 'TOKEN_YOK');
  const on = Boolean(v.last_import_at);
  const r = v.last_result;
  const { data: mapRow } = await supabase.from('site_settings').select('value').eq('key', 'meta_sheet_map').maybeSingle();
  const fields = mapRow?.value?.fields || {};
  const cols = { ...Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.label || k])), ...(v.columns || {}) };
  const rows = Object.entries(cols).sort(([a], [b]) => Number(SYSTEM.test(a)) - Number(SYSTEM.test(b)) || 0);
  const dev = canDelete(profile.role);

  return (
    <Shell profile={profile} active="int-meta-leads">
      <header className="page-head">
        <div className="int-title">
          <span className="int-logo"><img src="/logos/int/google-sheets.svg" alt="" width="34" height="34" /></span>
          <div>
            <span className="eyebrow">Entegrasyonlar</span>
            <h1 className="h1">E-Tablolar CRM</h1>
          </div>
        </div>
        <span className={on ? 'badge badge--on' : 'badge badge--off'}>{on ? 'Aktif' : 'Pasif'}</span>
      </header>

      {on ? null : (
        <div className="note-warn" role="alert">
          <strong>Meta CRM bağlantısı şu an pasif.</strong>
          <span>Meta formlarından gelen lead'ler henüz CRM'e aktarılmıyor. Kurulum tamamlanıp ilk lead geldiğinde bağlantı otomatik olarak aktif görünür.</span>
        </div>
      )}

      {sp.yeni ? <p className="note-ok" role="status">Yeni anahtar oluşturuldu. Apps Script'teki kodu aşağıdaki yeni haliyle değiştirin.</p> : null}
      {sp.hata ? <p className="form-error" role="alert">Anahtar yenilenemedi. Lütfen tekrar deneyin.</p> : null}

      <div>
        <section className="card">
          <h2 className="h2">Durum</h2>
          <div className="int-stats">
            <div><span className="hint">Toplam aktarılan</span><strong className="h2">{Number(v.total || 0)}</strong></div>
            <div><span className="hint">Son aktarım</span><strong>{v.last_import_at ? fmt(v.last_import_at) : '—'}</strong></div>
          </div>
          {r ? <p className="hint">Son çalışma: {r.imported} yeni, {r.duplicates} zaten vardı, {r.skipped} atlandı (isim/telefon eksik){r.sheet ? ` · sayfa: ${r.sheet}` : ''}.</p> : null}
          <p className="hint">Ek ücret yok: Meta'nın Google E-Tablolar bağlantısı ve Apps Script ücretsizdir. Aynı kişi iki kez gelmez (Meta lead ID ile kontrol edilir).</p>
        </section>
      </div>


      <section className="card" id="esleme">
        <div className="card-head">
          <h2 className="h2">Sütun eşleme</h2>
        </div>
        <p className="hint">Meta formuna eklediğiniz özel sorular E-Tablo'da ayrı sütun olarak gelir. Her sütunun CRM'de nereye yazılacağını buradan seçin. "Otomatik algıla" seçili sütunlarda sistem ad, telefon, e-posta ve onay sütunlarını kendisi bulur; tanımadığı sorular lead kartında soru-cevap olarak görünür. Değişiklikler yeni gelen lead'lere uygulanır.</p>
        {sp.eslesme ? <p className="note-ok" role="status">Eşleme kaydedildi.</p> : null}
        {sp.hata === 'esleme' ? <p className="form-error" role="alert">Eşleme kaydedilemedi. Lütfen tekrar deneyin.</p> : null}
        <form action={saveSheetMap}>
          {rows.length ? (
            <div className="table-scroll">
              <table className="tbl map-tbl">
                <thead><tr><th>E-Tablo sütunu</th><th>CRM alanı</th><th>Lead kartındaki başlık (isteğe bağlı)</th>{dev ? <th>Kaldır</th> : null}</tr></thead>
                <tbody>
                  {rows.map(([k, label], i) => {
                    const f = fields[k] || {};
                    return (
                      <tr key={k}>
                        <td>
                          <input type="hidden" name="k" value={k} />
                          <input type="hidden" name={`label_${i}`} value={label} />
                          <strong>{label}</strong>
                          {SYSTEM.test(k) ? <small className="hint"> · Meta sistem alanı</small> : null}
                        </td>
                        <td>
                          <label className="sr-only" htmlFor={`to-${i}`}>{label} için CRM alanı</label>
                          <select id={`to-${i}`} name={`to_${i}`} className="inp" defaultValue={f.to || 'auto'}>
                            {Object.entries(TARGET_LABEL).map(([t, l]) => <option key={t} value={t}>{l}</option>)}
                          </select>
                        </td>
                        <td>
                          <label className="sr-only" htmlFor={`ti-${i}`}>{label} için başlık</label>
                          <input id={`ti-${i}`} name={`title_${i}`} className="inp" maxLength={120} defaultValue={f.title || ''} placeholder="Sütun adı kullanılır" />
                        </td>
                        {dev ? <td>{f.manual ? <label className="check"><input type="checkbox" name={`del_${i}`} /> Kaldır</label> : null}</td> : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="hint">Henüz sütun bilgisi gelmedi. Apps Script kurulduğunda E-Tablo'daki sütun başlıkları birkaç dakika içinde burada listelenir (sadece başlıklar okunur, lead verisi değil). İsterseniz aşağıdan sütun adını kendiniz de ekleyebilirsiniz.</p>
          )}
          <div className="map-add">
            <label className="field">Sütun ekle (E-Tablo'daki başlığın aynısı)<input className="inp" name="new_col" maxLength={200} placeholder="ör. Welche Behandlung interessiert Sie?" /></label>
            <label className="field">CRM alanı
              <select name="new_to" className="inp" defaultValue="question">
                {Object.entries(TARGET_LABEL).filter(([t]) => t !== 'auto').map(([t, l]) => <option key={t} value={t}>{l}</option>)}
              </select>
            </label>
          </div>
          <div className="actions"><button type="submit" className="btn">Eşlemeyi kaydet</button></div>
        </form>
      </section>

      <section className="card">
        <div className="card-head">
          <h2 className="h2">Apps Script kodu</h2>
          <CopyButton text={code} label="Kodu kopyala" />
        </div>
        <pre className="code-block"><code>{code}</code></pre>
        <form action={rotateSheetToken} className="actions">
          <button type="submit" className="btn btn--ghost">Anahtarı yenile</button>
          <span className="hint">Kod başkasının eline geçerse yenileyin; ardından Apps Script'teki kodu güncelleyin. Eski anahtar hemen geçersiz olur.</span>
        </form>
      </section>
    </Shell>
  );
}
