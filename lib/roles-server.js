// Server-side check for destructive actions (only "Web geliştirici" may delete/remove).
import { canDelete } from '@/lib/roles';

export async function userCanDelete(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: p } = await supabase.from('profiles').select('role, is_active').eq('id', user.id).maybeSingle();
  return !!p?.is_active && canDelete(p.role);
}
