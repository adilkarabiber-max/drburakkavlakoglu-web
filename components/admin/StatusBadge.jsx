import { STATUS } from '@/lib/admin';

export default function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, bg: '#EEF2F5', fg: '#3D4B5C' };
  return (
    <span className="badge" style={{ background: s.bg, color: s.fg }}>
      {s.label}
    </span>
  );
}
