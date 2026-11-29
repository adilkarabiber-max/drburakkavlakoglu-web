import { isAdmin } from '@/lib/roles';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const STATUS = {
  new: { label: 'Yeni', bg: '#E6EEFB', fg: '#1E4BA3' },
  contacted: { label: 'İletişimde', bg: '#EEF2F5', fg: '#3D4B5C' },
  medical_review: { label: 'Doktor değerl.', bg: '#F1E9FB', fg: '#5B2A9A' },
  offer_sent: { label: 'Teklif gönderildi', bg: '#FFF4DE', fg: '#7A4E0A' },
  booked: { label: 'Rezervasyon', bg: '#E3F4EA', fg: '#0B5E33' },
  completed: { label: 'Tamamlandı', bg: '#E3F4EA', fg: '#0B5E33' },
  lost: { label: 'Kaybedildi', bg: '#FDECEC', fg: '#9B1C1C' },
};
export const STATUS_KEYS = Object.keys(STATUS);

export const ROLE_LABEL = { developer: 'Web geliştirici', admin: 'Yönetici', coordinator: 'Danışman', editor: 'Editör' };

// Loads the signed-in staff member. Redirects to login when signed out.
export async function getStaff() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: profile } = await supabase.from('profiles').select('id, full_name, email, username, role, is_active').eq('id', user.id).maybeSingle();
  return { supabase, user, profile };
}

export function canSeeLeads(profile) {
  return !!profile && profile.is_active && (isAdmin(profile.role) || profile.role === 'coordinator');
}

export function formatDate(value) {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(value));
  } catch {
    return value;
  }
}

export const CAT_LABEL = { bariatric: 'Obezite cerrahisi', plastic: 'Plastik cerrahi', hair: 'Saç ekimi', dental: 'Diş tedavisi', eye: 'Göz', face: 'Yüz & boyun' };

export const EVENT = {
  page_view: { label: 'Sayfa görüntüleme', icon: 'globe' },
  form_start: { label: 'Form başlatma', icon: 'clipboard' },
  form_submit: { label: 'Form gönderme', icon: 'check' },
  form_step: { label: 'Form adımı ilerledi', icon: 'route' },
  whatsapp_click: { label: 'WhatsApp tıklaması', icon: 'whatsapp' },
  phone_click: { label: 'Telefon tıklaması', icon: 'phone' },
  email_click: { label: 'E-posta tıklaması', icon: 'mail' },
  cta_click: { label: 'Başvuru butonu tıklaması', icon: 'arrow' },
};

export const FORM_LABEL = { 'hero-hero': 'Hızlı form', 'hero-card': 'Hızlı form', hair: 'Saç analizi formu', inquiry: 'Detaylı başvuru formu', float: 'Sağ alttaki buton', footer: 'Footer', header: 'Üst menü', page: 'Sayfa içi', form: 'Form', blog: 'Blog yazısı' };

export function initials(name) {
  return (name || '?').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
}

export function timeAgo(value) {
  if (!value) return '';
  const s = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (s < 60) return 'az önce';
  if (s < 3600) return `${Math.floor(s / 60)} dk önce`;
  if (s < 86400) return `${Math.floor(s / 3600)} sa önce`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} gün önce`;
  return formatDate(value);
}

// ISO → value for <input type="datetime-local"> in Istanbul time
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 3 * 3600000);
  return d.toISOString().slice(0, 16);
}

export function dueLabel(iso) {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  const day = 86400000;
  if (diff < 0) return { text: 'Gecikti', tone: 'late' };
  if (diff < day) return { text: 'Bugün', tone: 'soon' };
  if (diff < 2 * day) return { text: 'Yarın', tone: 'soon' };
  return { text: formatDate(iso).split(' ').slice(0, 2).join(' '), tone: '' };
}
