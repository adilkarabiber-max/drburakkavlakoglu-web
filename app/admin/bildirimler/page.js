import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import NotifySetup from '@/components/admin/NotifySetup';
import { getStaff } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function Notifications({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !profile.role) {
    return (
      <Shell profile={profile || { email: user.email }} active="notify">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data: devices } = await supabase.from('push_subscriptions').select('id, endpoint, device, prefs, created_at, last_used_at').eq('user_id', user.id).order('created_at', { ascending: false });
  return (
    <Shell profile={profile} active="notify">
      <div className="page-head">
        <div>
          <span className="eyebrow">Mobil bildirimler</span>
          <h1 className="h1">Bildirimler</h1>
          <p className="muted" style={{ margin: 0 }}>Yeni hasta talebi geldiğinde, takip zamanı geldiğinde ve onayınızı bekleyen yeni bir makale olduğunda telefonunuza bildirim gelir.</p>
        </div>
      </div>
      <NotifySetup devices={devices || []} onboarding={sp.kurulum === '1'} />
    </Shell>
  );
}
