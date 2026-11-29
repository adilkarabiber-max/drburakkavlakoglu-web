import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff, canSeeLeads, STATUS, STATUS_KEYS, CAT_LABEL } from '@/lib/admin';
import { SOURCES } from '@/lib/crm';
import { DIAL, COUNTRY_TOP, COUNTRY_CODES } from '@/lib/i18n';
import { countryName } from '@/lib/audiences';
import { createLead } from '../actions';

export const dynamic = 'force-dynamic';

const ERR = {
  isim: 'Ad soyad en az 2 karakter olmalı.',
  telefon: 'Telefon numarası geçersiz. Ülke kodunu seçip numarayı başında 0 olmadan girin.',
  eposta: 'E-posta adresi geçersiz.',
  onay: 'Hastanın sağlık verilerinin işlenmesine onay verdiğini işaretlemeden kayıt yapılamaz.',
  kayit: 'Kaydedilemedi. Lütfen tekrar deneyin.',
};

export default async function NewPatient({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="crm">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data: staff } = await supabase.from('profiles').select('id, full_name, email').in('role', ['admin', 'developer', 'coordinator']).eq('is_active', true).order('full_name');
  const codes = [...COUNTRY_TOP, ...COUNTRY_CODES.filter((c) => !COUNTRY_TOP.includes(c)).sort((a, b) => countryName(a).localeCompare(countryName(b), 'tr'))];

  return (
    <Shell profile={profile} active="crm">
      <Link href="/admin/crm" className="back">← CRM panosu</Link>
      <div className="page-head">
        <div>
          <span className="eyebrow">CRM</span>
          <h1 className="h1">Yeni hasta ekle</h1>
          <p className="muted" style={{ margin: 0 }}>Telefon, WhatsApp, Instagram, tavsiye veya ofis ziyareti gibi web sitesi dışından gelen hastalar için.</p>
        </div>
      </div>
      {ERR[sp.hata] ? <p className="form-error" role="alert">{ERR[sp.hata]}</p> : null}

      <form action={createLead} className="two two--wide">
        <div className="stack">
          <section className="card">
            <h2 className="h2">Kişi bilgileri</h2>
            <label className="field">Ad Soyad *<input className="inp" name="full_name" required minLength={2} maxLength={120} autoComplete="off" /></label>
            <div className="field">
              <span>Telefon *</span>
              <div className="row-form">
                <label className="sr-only" htmlFor="pc">Ülke kodu</label>
                <select id="pc" name="phone_country" className="inp" style={{ width: 150, flex: 'none' }} defaultValue="DE">
                  {codes.map((c) => <option key={c} value={c}>{c} {DIAL[c]}</option>)}
                </select>
                <label className="sr-only" htmlFor="ph">Numara</label>
                <input id="ph" className="inp" name="phone" inputMode="tel" required placeholder="1512 3456789" autoComplete="off" />
              </div>
            </div>
            <label className="check"><input type="checkbox" name="whatsapp" defaultChecked /> Bu numara WhatsApp kullanıyor</label>
            <label className="field">E-posta<input className="inp" type="email" name="email" maxLength={200} autoComplete="off" /></label>
            <div className="dl" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label className="field">
                İletişim dili
                <select name="locale" className="inp" defaultValue="de">
                  <option value="de">Almanca</option>
                  <option value="tr">Türkçe</option>
                  <option value="en">İngilizce</option>
                  <option value="es">İspanyolca</option>
                </select>
              </label>
              <label className="field">
                Yaşadığı ülke
                <select name="residence_country" className="inp" defaultValue="">
                  <option value="">Seçin</option>
                  {codes.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
                </select>
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="h2">Tedavi</h2>
            <div className="dl" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label className="field">
                Kategori
                <select name="category" className="inp" defaultValue="">
                  <option value="">Henüz belli değil</option>
                  {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label className="field">İşlem<input className="inp" name="treatment_choice" maxLength={80} placeholder="ör. Tüp mide, 4000 greft…" /></label>
            </div>
            <label className="field">Planlanan tedavi tarihi<input className="inp" type="date" name="treatment_date" /></label>
            <label className="field">Not<textarea className="inp" name="note" rows={4} maxLength={2000} placeholder="Görüşme notları, hastanın soruları, sağlık geçmişi…" /></label>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <h2 className="h2">Süreç</h2>
            <label className="field">
              Kaynak *
              <select name="channel" className="inp" defaultValue="phone">
                {Object.entries(SOURCES).filter(([k]) => k !== 'web' && k !== 'meta' && k !== 'chat').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field">Tavsiye eden / kampanya<input className="inp" name="referrer" maxLength={120} placeholder="İsteğe bağlı" /></label>
            <label className="field">
              Aşama
              <select name="status" className="inp" defaultValue="contacted">
                {STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS[k].label}</option>)}
              </select>
            </label>
            <label className="field">
              Danışman
              <select name="assigned_to" className="inp" defaultValue={user.id}>
                <option value="">Atanmadı</option>
                {(staff || []).map((s) => <option key={s.id} value={s.id}>{s.full_name || s.email}</option>)}
              </select>
            </label>
            <label className="field">Sonraki adım<input className="inp" name="next_action" maxLength={200} placeholder="ör. Fotoğrafları iste, teklif gönder" /></label>
            <label className="field">Takip tarihi<input className="inp" type="datetime-local" name="next_action_at" /></label>
          </section>

          <section className="card">
            <h2 className="h2">Onaylar</h2>
            <label className="check" style={{ alignItems: 'flex-start' }}>
              <input type="checkbox" name="consent" required />
              <span>Hasta, sağlık verilerinin tedavi talebi için işlenmesine açık rıza verdi (KVKK / DSGVO Art. 9). *</span>
            </label>
            <label className="check" style={{ alignItems: 'flex-start' }}>
              <input type="checkbox" name="marketing" />
              <span>Hasta, kampanya ve bilgilendirme mesajları almayı kabul etti (isteğe bağlı).</span>
            </label>
            <p className="hint">Onay bilgisi hastanın kaydına kaynak kanalı ve tarihle birlikte işlenir.</p>
            <button type="submit" className="btn btn--primary">Hastayı kaydet</button>
          </section>
        </div>
      </form>
    </Shell>
  );
}
