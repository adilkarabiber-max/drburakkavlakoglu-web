import { isAdmin } from '@/lib/roles';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff } from '@/lib/admin';
import { aiReady, AI_MODEL } from '@/lib/ai';

export const dynamic = 'force-dynamic';

const FEATURES = [
  ['Taslak yaz', 'Başlık ve odak anahtar kelimeden SEO uyumlu, ara başlıklı ve sık sorulan sorular bölümü olan bir taslak hazırlar.'],
  ['SEO alanlarını doldur', 'SEO başlığı, meta açıklama, özet, adres ve odak anahtar kelime önerir.'],
  ['SEO puanını yükselt', 'SEO puanındaki eksik maddelere göre metni düzenler.'],
  ['Seçili metni düzenle', 'Seçilen kısmı kısaltır, sadeleştirir veya daha akıcı hâle getirir.'],
  ['Çeviri', 'Makaleyi seçilen dillere çevirip her dil için ayrı taslak oluşturur.'],
];

export default async function ClaudeIntegration() {
  const { user, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="int-claude">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const on = aiReady();
  return (
    <Shell profile={profile} active="int-claude">
      <header className="page-head">
        <div className="int-title">
          <span className="int-logo"><img src="/logos/int/claude.svg" alt="" width="34" height="34" /></span>
          <div>
            <span className="eyebrow">Entegrasyonlar</span>
            <h1 className="h1">Claude</h1>
          </div>
        </div>
        <span className={on ? 'badge badge--on' : 'badge badge--off'}>{on ? 'Bağlı' : 'Pasif'}</span>
      </header>

      <div className="card">
        <h2 className="h2">Bağlantı</h2>
        {on ? (
          <p>Claude bağlı. Makaleler editöründeki “Claude asistan” araçları kullanılabilir. Model: <code>{AI_MODEL}</code></p>
        ) : (
          <>
            <p>Bağlantı şu an pasif. Kurulduğunda Makaleler editöründeki “Claude asistan” araçları açılır.</p>
            <ol className="steps-list">
              <li>console.anthropic.com adresinden bir API anahtarı oluşturun (hocanın veya kliniğin kendi hesabıyla).</li>
              <li>Vercel’de projenin ayarlarında <code>ANTHROPIC_API_KEY</code> adıyla ortam değişkeni olarak ekleyin.</li>
              <li>Siteyi yeniden yayınlayın; bu sayfada durum “Bağlı” olur.</li>
            </ol>
            <p className="hint">Güvenlik için anahtar bu panele veya veritabanına yazılmaz; yalnızca sunucu ortamında tutulur. Anahtarı e-posta veya mesajla paylaşmayın.</p>
          </>
        )}
        <div className="actions">
          <button type="button" className="btn btn--primary" disabled>{on ? 'Bağlı' : 'Bağlan (pasif)'}</button>
          <a className="btn btn--ghost" href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">Anthropic Console’u aç ↗</a>
        </div>
      </div>

      <div className="card">
        <h2 className="h2">Makalelerde neler yapar?</h2>
        <ul className="ai-feat">
          {FEATURES.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
        </ul>
        <p className="hint">Claude istatistik, hasta hikâyesi veya kaynak uydurmayacak şekilde yönlendirilir; yazdıkları her zaman taslak olarak kalır, otomatik yayınlanmaz. Kullanım ücreti API anahtarının sahibi olan Anthropic hesabına yansır.</p>
      </div>
    </Shell>
  );
}
