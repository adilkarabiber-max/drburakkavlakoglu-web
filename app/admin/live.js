'use server';

import { createClient } from '@/lib/supabase/server';

// Visitors seen in the last 3 minutes (staff only via RLS)
export async function liveVisitors() {
  const supabase = await createClient();
  const since = new Date(Date.now() - 3 * 60000).toISOString();
  const { data } = await supabase
    .from('site_presence')
    .select('visitor, country, region, city, path, device, locale, lat, lon, first_seen, last_seen')
    .gte('last_seen', since)
    .order('last_seen', { ascending: false })
    .limit(100);
  return (data || []).map((r) => ({ ...r, visitor: r.visitor.slice(0, 6) }));
}
