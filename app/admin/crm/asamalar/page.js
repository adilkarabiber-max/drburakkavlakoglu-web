import { canDelete } from '@/lib/roles';
import { isAdmin } from '@/lib/roles';
import Link from 'next/link';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import StageEditor from '@/components/admin/StageEditor';
import { getStaff } from '@/lib/admin';
import { loadStages, stageOf } from '@/lib/crm-stages';
import { saveStages } from '../actions';

export const dynamic = 'force-dynamic';

export default async function Stages({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!profile?.is_active || !isAdmin(profile.role)) {
    return (
      <Shell profile={profile || { email: user.email }} active="crm">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const stages = await loadStages(supabase);
  const { data: leads } = await supabase.from('leads').select('stage, status').limit(10000);
  const counts = {};
  (leads || []).forEach((l) => {
    const k = stageOf(l, stages);
    counts[k] = (counts[k] || 0) + 1;
  });
  return (
    <Shell profile={profile} active="crm">
      <Link href="/admin/crm" className="back">← CRM panosu</Link>
      <div className="page-head">
        <div>
          <span className="eyebrow">CRM</span>
          <h1 className="h1">Aşamalar</h1>
        </div>
      </div>
      {sp.ok ? <p className="note-ok" role="status">Aşamalar kaydedildi.</p> : null}
      {sp.hata ? <p className="form-error" role="alert">{sp.hata === 'yetki' ? 'Aşama silme yetkisi yalnızca web geliştiricide.' : 'Kaydedilemedi. Lütfen tekrar deneyin.'}</p> : null}
      <StageEditor key={stages.map((s) => s.key + s.label + s.base + s.color).join()} action={saveStages} initial={stages} counts={counts} allowRemove={canDelete(profile.role)} />
    </Shell>
  );
}
