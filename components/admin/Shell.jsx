import { isAdmin as isAdminRole, canDelete } from '@/lib/roles';
import Link from 'next/link';
import { ROLE_LABEL } from '@/lib/admin';
import { createClient } from '@/lib/supabase/server';
import { INTEGRATIONS, isConnected } from '@/lib/integrations';
import MobileNav from '@/components/admin/MobileNav';

const IC = {
  dashboard: <><rect x="3.5" y="3.5" width="7" height="8" rx="2" /><rect x="13.5" y="3.5" width="7" height="5" rx="2" /><rect x="13.5" y="11.5" width="7" height="9" rx="2" /><rect x="3.5" y="14.5" width="7" height="6" rx="2" /></>,
  leads: <><circle cx="9" cy="8" r="3.4" /><path d="M2.8 19.5c.7-3.3 3.2-5.2 6.2-5.2s5.5 1.9 6.2 5.2" /><path d="M15.5 4.8a3.2 3.2 0 010 6.2M18 14.6c1.8.7 3 2.4 3.4 4.9" /></>,
  users: <><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-3.6 3.8-5.6 7.5-5.6s6.7 2 7.5 5.6" /><path d="M18 4.5v4M16 6.5h4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 110-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z" /></>,
  blog: <><path d="M5 4h10l4 4v12H5z" /><path d="M15 4v4h4" /><path d="M8.5 12h7M8.5 15.5h7M8.5 8.5h3" /></>,
  notify: <><path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 003.4 0" /></>,
  seo: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5.5 5.5" /><path d="M8 10.5h5M10.5 8v5" /></>,
  crm: <><rect x="3.5" y="4" width="5" height="16" rx="1.6" /><rect x="9.5" y="4" width="5" height="11" rx="1.6" /><rect x="15.5" y="4" width="5" height="7" rx="1.6" /></>,
  hero: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 15l5-4.5 4 3.5 3-2.5 6 5" /><circle cx="15.5" cy="8.5" r="1.6" /></>,
  ba: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M12 5v14" /><path d="M6 15l2.5-3 2 2M14.5 15l2-2.5 2.5 2.5" /></>,
  chat: <><path d="M12 4c-4.7 0-8.5 3.13-8.5 7 0 2.05 1.07 3.9 2.78 5.17L5.5 19.8l3.62-1.9c.9.23 1.87.35 2.88.35 4.7 0 8.5-3.13 8.5-7S16.7 4 12 4z" /><path d="M8.5 10h7M8.5 13h4.5" /></>,
  onay: <><path d="M20 6.5L9.5 17 4 11.5" /><rect x="2.5" y="2.5" width="19" height="19" rx="4" /></>,
  sss: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.7" /><circle cx="12" cy="17" r=".6" fill="currentColor" /></>,
  audiences: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
};
const Svg = ({ k }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IC[k]}</svg>
);

const NAV = [
  { href: '/admin', label: 'Genel Bakış', key: 'dashboard' },
  { href: '/admin/crm', label: 'CRM', key: 'crm', count: true, also: ['leads'] },
  { href: '/admin/hedef-kitleler', label: 'Hedef Kitleler', key: 'audiences' },
  { href: '/admin/onay', label: 'Onay Bekleyenler', key: 'onay', roles: ['admin', 'developer', 'editor'], appr: true },
  { href: '/admin/blog', label: 'Makaleler', key: 'blog', roles: ['admin', 'developer', 'editor'] },
  { href: '/admin/sss', label: 'Sık Sorulan Sorular', key: 'sss', roles: ['admin', 'developer', 'editor'] },
  { href: '/admin/header', label: 'Site Medyası', key: 'hero', roles: ['admin', 'developer'] },
  { href: '/admin/seo', label: 'SEO', key: 'seo', roles: ['admin', 'developer', 'editor'] },
];

export default async function Shell({ profile, active, children }) {
  let newCount = 0;
  let chatCount = 0;
  let apprCount = 0;
  let tracking = {};
  let maint = false;
  let metaOn = false;
  const isAdmin = isAdminRole(profile?.role);
  const isDev = canDelete(profile?.role);
  if (isAdmin || profile?.role === 'coordinator') {
    try {
      const supabase = await createClient();
      const [{ count }, tr, chats] = await Promise.all([
        supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
        isAdmin ? supabase.from('site_settings').select('key, value').in('key', ['tracking', 'maintenance', 'meta_sheet']) : Promise.resolve({ data: [] }),
        supabase.from('chat_threads').select('id', { count: 'exact', head: true }).gt('unread_staff', 0),
      ]);
      newCount = count || 0;
      chatCount = chats?.count || 0;
      (tr?.data || []).forEach((r) => {
        if (r.key === 'tracking') tracking = r.value || {};
        if (r.key === 'maintenance') maint = !!r.value?.enabled;
        if (r.key === 'meta_sheet') metaOn = !!r.value?.last_import_at;
      });
    } catch {}
  }
  if (['admin', 'developer', 'editor'].includes(profile?.role)) {
    try {
      const sb = await createClient();
      const [{ count }, faq] = await Promise.all([
        sb.from('blog_posts').select('id', { count: 'exact', head: true }).in('review_status', ['doctor', 'ready']),
        sb.from('faq_items').select('id', { count: 'exact', head: true }).eq('review_status', 'doctor'),
      ]);
      apprCount = (count || 0) + (faq?.count || 0);
    } catch {}
  }
  const initials = (profile?.full_name || profile?.username || profile?.email || '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');
  return (
    <div className="shell">
      <MobileNav newCount={newCount} />
      <aside className="side" id="admin-side">
        <Link href="/admin" className="side-brand" aria-label="Prof. Dr. Burak Kavlakoğlu – Yönetim Paneli">
          <img src="/logo-200.png" alt="Prof. Dr. Burak Kavlakoğlu" width="155" height="35" />
          <small>YÖNETİM PANELİ</small>
        </Link>
        <nav className="side-nav" aria-label="Admin menü">
          {NAV.filter((n) => !n.roles || n.roles.includes(profile?.role)).map((n) => (
            <Link key={n.key} href={n.href} className={active === n.key || n.also?.includes(active) ? 'nv nv--on' : 'nv'} aria-current={active === n.key || n.also?.includes(active) ? 'page' : undefined}>
              <Svg k={n.key} />
              {n.label}
              {n.count && newCount ? <span className="nv-count" aria-label={`${newCount} yeni`}>{newCount}</span> : null}
              {n.appr && apprCount ? <span className="nv-count" aria-label={`${apprCount} onay bekliyor`}>{apprCount}</span> : null}
              {n.chat && chatCount ? <span className="nv-count" aria-label={`${chatCount} okunmamış`}>{chatCount}</span> : null}
            </Link>
          ))}
        </nav>
        {isAdmin ? (
          <nav className="side-sec" aria-label="Entegrasyonlar">
            <span className="side-label">Entegrasyonlar</span>
            {INTEGRATIONS.map((it) => {
              const on = isConnected(it, tracking);
              const key = `int-${it.slug}`;
              return (
                <Link key={it.slug} href={`/admin/entegrasyonlar/${it.slug}`} className={active === key ? 'nv nv--on' : 'nv'} aria-current={active === key ? 'page' : undefined}>
                  <img className="nv-logo" src={it.logo} alt="" width="20" height="20" />
                  {it.title}
                  <span className={on ? 'nv-dot nv-dot--on' : 'nv-dot'} title={on ? 'Bağlı' : 'Bağlı değil'} aria-label={on ? 'Bağlı' : 'Bağlı değil'} />
                </Link>
              );
            })}
            <Link href="/admin/entegrasyonlar/claude" className={active === 'int-claude' ? 'nv nv--on' : 'nv'} aria-current={active === 'int-claude' ? 'page' : undefined}>
              <img className="nv-logo" src="/logos/int/claude.svg" alt="" width="20" height="20" />
              Claude
              <span className="nv-dot nv-dot--on" title="Bağlı · adilkarabiber" aria-label="Bağlı" />
            </Link>
            <Link href="/admin/entegrasyonlar/meta-leads" className={active === 'int-meta-leads' ? 'nv nv--on' : 'nv'} aria-current={active === 'int-meta-leads' ? 'page' : undefined}>
              <img className="nv-logo" src="/logos/int/google-sheets.svg" alt="" width="20" height="20" />
              E-Tablolar CRM
              {metaOn ? <span className="nv-dot nv-dot--on" title="Aktif" aria-label="Aktif" /> : <span className="nv-dot" title="Bağlı değil" aria-label="Bağlı değil" />}
            </Link>
          </nav>
        ) : null}
        <nav className="side-sec" aria-label="Yönetim">
          <span className="side-label">Yönetim</span>
          {isAdmin ? (
            <Link href="/admin/kullanicilar" className={active === 'users' ? 'nv nv--on' : 'nv'} aria-current={active === 'users' ? 'page' : undefined}>
              <Svg k="users" />Kullanıcılar
            </Link>
          ) : null}
          <Link href="/admin/bildirimler" className={active === 'notify' ? 'nv nv--on' : 'nv'} aria-current={active === 'notify' ? 'page' : undefined}>
            <Svg k="notify" />Bildirimler
          </Link>
          {isAdmin ? (
            <Link href="/admin/ayarlar" className={active === 'settings' ? 'nv nv--on' : 'nv'} aria-current={active === 'settings' ? 'page' : undefined}>
              <Svg k="settings" />Ayarlar
              {maint && isDev ? <span className="nv-count nv-count--warn">Bakım</span> : null}
            </Link>
          ) : null}
        </nav>
        <a className="side-site" href="/tr" target="_blank" rel="noopener noreferrer">Siteyi görüntüle ↗</a>
        <div className="side-user">
          <span className="avatar">{initials}</span>
          <span className="side-user-txt">
            <strong>{profile?.full_name || profile?.username || profile?.email}</strong>
            <small>{ROLE_LABEL[profile?.role] || 'Rol atanmadı'} · <Link href="/admin/hesap" className="side-user-link">Şifre</Link></small>
          </span>
          <form action="/admin/logout" method="post">
            <button type="submit" className="linkbtn">Çıkış</button>
          </form>
        </div>
      </aside>
      <main className="main">
        {children}
      </main>
    </div>
  );
}
