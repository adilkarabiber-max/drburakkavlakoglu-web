'use client';

import { useState } from 'react';
import Select from '@/components/admin/Select';

export default function StageSelect({ action, id, value, options }) {
  const [v, setV] = useState(value);
  return (
    <form action={action} className="row-form">
      <input type="hidden" name="id" value={id} />
      <Select name="stage" value={v} onChange={setV} options={options} ariaLabel="Aşama" />
      <button className="btn btn--primary" type="submit" disabled={v === value}>Kaydet</button>
    </form>
  );
}
