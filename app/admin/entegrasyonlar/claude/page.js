import { isAdmin } from '@/lib/roles';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import { getStaff } from '@/lib/admin';
import { aiReady, AI_MODEL } from '@/lib/ai';

export const dynamic = 'force-dynamic';

// Estimated cost per action (Claude Sonnet 5.5: $2 / 1M input, $10 / 1M output tokens; checked Dec 2026)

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
        <span className="badge badge--on">Bağlı</span>
      </header>

      <div className="card">
        <h2 className="h2">Bağlantı</h2>
        {on ? (
          <p>Claude bağlı. Makaleler editöründeki “Claude asistan” araçları kullanılabilir. Model: <code>{AI_MODEL}</code></p>
        ) : (
          <>
            <p><strong>adilkarabiber</strong> kullanıcısı üzerinden bağlı. Hocanın “Makale yaz” ile gönderdiği makaleler her sabah Claude tarafından düzenlenir (SEO alanları + İngilizce taslak) ve onayınıza gelir.</p>
            <p className="hint">Editördeki anlık araçlar (Taslak yaz, Kısalt, Çevir…) için ayrıca API anahtarı gerekir; isterseniz aşağıdaki adımlarla açabilirsiniz.</p>
            <ol className="steps-list">
              <li>console.anthropic.com adresinden bir API anahtarı oluşturun (hocanın veya kliniğin kendi hesabıyla).</li>
              <li>Vercel’de projenin ayarlarında <code>ANTHROPIC_API_KEY</code> adıyla ortam değişkeni olarak ekleyin.</li>
              <li>Siteyi yeniden yayınlayın; bu sayfada durum “Bağlı” olur.</li>
            </ol>
            <p className="hint">Güvenlik için anahtar bu panele veya veritabanına yazılmaz; yalnızca sunucu ortamında tutulur. Anahtarı e-posta veya mesajla paylaşmayın.</p>
          </>
        )}
        <div className="actions">
          <button type="button" className="btn btn--primary" disabled>Bağlı · adilkarabiber</button>
          <a className="btn btn--ghost" href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">Anthropic Console’u aç ↗</a>
        </div>
      </div>

    </Shell>
  );
}
