import { redirect } from 'next/navigation';
import { INTEGRATIONS } from '@/lib/integrations';

export default function Integrations() {
  redirect(`/admin/entegrasyonlar/${INTEGRATIONS[0].slug}`);
}
