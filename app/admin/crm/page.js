import { isAdmin } from '@/lib/roles';
import Link from 'next/link';
import CrmTabs from '@/components/admin/CrmTabs';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import CrmBoard from '@/components/admin/CrmBoard';
import FilterBar from '@/components/admin/FilterBar';
import Icon from '@/components/Icon';
import { getStaff, canSeeLeads, STATUS, STATUS_KEYS, CAT_LABEL, initials, timeAgo, dueLabel } from '@/lib/admin';
import { SOURCES, sourceOf } from '@/lib/crm';
import { loadStages, stageOf, CLOSED } from '@/lib/crm-stages';

export const dynamic = 'force-dynamic';

export default async function Crm({ searchParams }) {
  const sp = (await searchParams) || {};
  const { supabase, user, profile } = await getStaff();
  if (!canSeeLeads(profile)) {
    return (
      <Shell profile={profile || { email: user.email }} active="crm">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const mine = sp.benim === '1';
  const kat = Object.keys(CAT_LABEL).includes(sp.kat) ? sp.kat : null;
  const kaynak = SOURCES[sp.kaynak] ? sp.kaynak : null;
  const kapali = sp.kapali === '1'; // show completed / lost
  const q = typeof sp.q === 'string' ? sp.q.trim().toLocaleLowerCase('tr').slice(0, 60) : '';

  let query = supabase
    .from('leads')
    .select('id, full_name, status, stage, phone_e164, whatsapp, created_at, details, source, assigned_to, next_action_at, next_action, treatment_date, treatment_categories(key), profiles:assigned_to(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(800);
  if (mine) query = query.eq('assigned_to', user.id);
  const { data: leads } = await query;

  const rows = (leads || []).filter((l) => (!kat || l.treatment_categories?.key === kat) && (!kaynak || sourceOf(l) === kaynak) && (!q || l.full_name.toLocaleLowerCase('tr').includes(q)));
  const allStages = await loadStages(supabase);
  const shown = allStages.filter((st) => kapali || !CLOSED.includes(st.base));
  const columns = shown.map((st) => ({ key: st.key, label: st.label, fg: st.color, hint: st.hint }));
  const options = allStages.map((st) => [st.key, st.label]);
  const cards = rows
    .map((l) => ({ l, st: stageOf(l, allStages) }))
    .filter(({ st }) => shown.some((x) => x.key === st))
    .map(({ l, st }) => ({
      id: l.id,
      name: l.full_name,
      status: st,
      phone: l.phone_e164,
      wa: l.whatsapp !== false,
      cat: CAT_LABEL[l.treatment_categories?.key] || null,
      source: SOURCES[sourceOf(l)],
      files: Array.isArray(l.details?.files) ? l.details.files.length : 0,
      ago: timeAgo(l.created_at),
      owner: l.profiles ? initials(l.profiles.full_name || l.profiles.email) : '',
      due: dueLabel(l.next_action_at),
      nextAction: l.next_action || '',
      treatmentDate: l.treatment_date ? l.treatment_date.split('-').reverse().join('.') : '',
    }));
  const overdue = rows.filter((l) => l.next_action_at && new Date(l.next_action_at) < new Date() && !['completed', 'lost'].includes(l.status)).length;
  const open = rows.filter((l) => !['completed', 'lost'].includes(l.status)).length;

  return (
    <Shell profile={profile} active="crm">
      <CrmTabs active="crm" />
      <div className="page-head">
        <div>
          <span className="eyebrow">CRM</span>
          <h1 className="h1">Hasta süreç panosu</h1>
          <p className="muted" style={{ margin: 0 }}>Kartları sürükleyerek aşama değiştirin. {open} açık hasta{overdue ? ` · ${overdue} takip gecikti` : ''}.</p>
        </div>
        <div className="actions">
          {isAdmin(profile.role) ? <Link href="/admin/crm/asamalar" className="btn btn--ghost">Aşamaları düzenle</Link> : null}
          <Link href="/admin/crm/yeni" className="btn btn--gold"><Icon name="user" size={18} />Yeni hasta ekle</Link>
        </div>
      </div>

      <FilterBar
        search={{ name: 'q', label: 'Hasta ara', placeholder: 'Hasta adı ara…', value: sp.q || '' }}
        fields={[
          { name: 'kat', label: 'Tedavi', value: kat, options: Object.entries(CAT_LABEL) },
          { name: 'kaynak', label: 'Kaynak', value: kaynak, options: Object.entries(SOURCES) },
        ]}
        toggles={[
          { name: 'benim', label: 'Bana atananlar', on: mine },
          { name: 'kapali', label: 'Kapanan aşamalar', on: kapali },
        ]}
        count={`${cards.length} kart`}
      />

      <CrmBoard key={JSON.stringify(sp) + allStages.map((x) => x.key).join()} columns={columns} options={options} cards={cards} />
    </Shell>
  );
}
