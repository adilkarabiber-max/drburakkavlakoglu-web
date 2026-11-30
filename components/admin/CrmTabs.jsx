import Link from 'next/link';

// CRM section tabs: pipeline board + lead list
export default function CrmTabs({ active, newCount = 0 }) {
  return (
    <nav className="crm-tabs" aria-label="CRM">
      <Link href="/admin/crm" className={active === 'crm' ? 'on' : ''} aria-current={active === 'crm' ? 'page' : undefined}>Süreç panosu</Link>
      <Link href="/admin/leads" className={active === 'leads' ? 'on' : ''} aria-current={active === 'leads' ? 'page' : undefined}>
        Hasta talepleri{newCount ? <b>{newCount}</b> : null}
      </Link>
    </nav>
  );
}
