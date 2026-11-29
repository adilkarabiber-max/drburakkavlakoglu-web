import { canDelete } from '@/lib/roles';
import { isAdmin } from '@/lib/roles';
import Shell from '@/components/admin/Shell';
import NoAccess from '@/components/admin/NoAccess';
import HeroEditor from '@/components/admin/HeroEditor';
import TreatmentMediaEditor from '@/components/admin/TreatmentMediaEditor';
import PatientVideosEditor from '@/components/admin/PatientVideosEditor';
import TestimonialsEditor from '@/components/admin/TestimonialsEditor';
import { getStaff, CAT_LABEL } from '@/lib/admin';
import { saveHero, saveTreatmentMedia, savePatientVideos, saveTestimonials } from './actions';

export const dynamic = 'force-dynamic';

export default async function HeaderAdmin() {
  const { supabase, user, profile } = await getStaff();
  if (!(profile && profile.is_active && isAdmin(profile.role))) {
    return (
      <Shell profile={profile || { email: user.email }} active="hero">
        <NoAccess email={user.email} />
      </Shell>
    );
  }
  const { data: rows } = await supabase.from('site_settings').select('key, value').in('key', ['hero', 'treatment_media', 'patient_videos', 'testimonials']);
  const v = rows?.find((r) => r.key === 'hero')?.value || {};
  const tm = rows?.find((r) => r.key === 'treatment_media')?.value || {};
  const pv = rows?.find((r) => r.key === 'patient_videos')?.value?.items;
  const ts = rows?.find((r) => r.key === 'testimonials')?.value?.items;
  return (
    <Shell profile={profile} active="hero">
      <header className="page-head">
        <div>
          <span className="eyebrow">Site içeriği</span>
          <h1 className="h1">Site Medyası</h1>
        </div>
      </header>
      <HeroEditor initial={{ slides: Array.isArray(v.slides) ? v.slides : [], video_url: v.video_url || null }} save={saveHero} allowRemove={canDelete(profile.role)} />
      <div style={{ height: 18 }} />
      <PatientVideosEditor initial={Array.isArray(pv) ? pv : []} save={savePatientVideos} allowRemove={canDelete(profile.role)} />
      <div style={{ height: 18 }} />
      <TestimonialsEditor initial={Array.isArray(ts) ? ts : []} save={saveTestimonials} />
      <div style={{ height: 18 }} />
      <TreatmentMediaEditor initial={tm} labels={CAT_LABEL} save={saveTreatmentMedia} allowRemove={canDelete(profile.role)} />
    </Shell>
  );
}
