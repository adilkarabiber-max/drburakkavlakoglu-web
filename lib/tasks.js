// "Yapılacaklar" for the overview: follow-ups that are due and new requests that still need a first reply.
const H = 3600000;

export function buildTasks(leads, { now = Date.now(), closed = ['completed', 'lost'] } = {}) {
  const endOfDay = (() => {
    const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(now));
    return Date.parse(`${d}T23:59:59+03:00`);
  })();
  const out = [];
  (leads || []).forEach((l) => {
    if (closed.includes(l.status)) return;
    const due = l.next_action_at ? Date.parse(l.next_action_at) : null;
    if (due && due <= endOfDay) {
      const late = due < now;
      out.push({ id: l.id, lead: l, kind: late ? 'late' : 'today', title: l.next_action || 'Takip', at: due, prio: late ? 0 : 2 });
      return;
    }
    if (l.status === 'new' && !l.last_contact_at) {
      const age = now - Date.parse(l.created_at);
      out.push({ id: l.id, lead: l, kind: age > 24 * H ? 'waiting' : 'new', title: 'İlk dönüş yapılmadı', at: Date.parse(l.created_at), age, prio: age > 24 * H ? 1 : 3 });
    }
  });
  out.sort((a, b) => a.prio - b.prio || a.at - b.at);
  return out;
}

export const TASK_LABEL = {
  late: { text: 'Gecikti', tone: 'late' },
  waiting: { text: '24 saati geçti', tone: 'late' },
  today: { text: 'Bugün', tone: 'soon' },
  new: { text: 'Yeni talep', tone: 'soon' },
};
