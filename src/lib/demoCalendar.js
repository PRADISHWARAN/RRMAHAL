// Dev only. This module has no Supabase credentials, session or network calls.
const key = 'rr-calendar-preview-v1'
const read = () => JSON.parse(localStorage.getItem(key) || '[]')
export const demoCalendar = {
  async read(first, until) {
    return read().filter(day => day >= first && day < until).sort()
  },
  async change(date, lock) {
    const bookings = new Set(read())
    if (bookings.has(date) === lock) throw new Error('Date already changed')
    if (lock) bookings.add(date)
    else bookings.delete(date)
    localStorage.setItem(key, JSON.stringify([...bookings]))
  },
  subscribe(refresh) {
    const changed = e => { if (e.key === key || !e.key) refresh() }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  },
}
