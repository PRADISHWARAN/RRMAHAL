const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const configured = Boolean(url && key)
// The optional, browser-only preview is removed from production builds.
export const demo = import.meta.env.DEV && !url && !key && new URLSearchParams(location.search).get('demo') === '1'

export async function calendarApi(owner = false) {
  if (demo) return (await import('./demoCalendar.js')).demoCalendar
  if (!configured) return null
  const { createClient } = await import('@supabase/supabase-js')
  const db = createClient(url, key, {
    auth: {
      detectSessionInUrl: false,
      persistSession: owner,
      autoRefreshToken: owner,
      storageKey: owner ? 'rr-owner' : 'rr-public',
      ...(owner && { storage: window.sessionStorage }),
    },
  })

  const dates = () => db.from('rr_booked_dates')
  return {
    auth: db.auth,
    async isOwner(id) {
      const { data, error } = await db.from('rr_calendar_owners').select('user_id')
        .eq('user_id', id).maybeSingle()
      if (error) throw error
      return data?.user_id === id
    },
    async read(first, until, signal) {
      const { data, error } = await dates().select('booked_on')
        .gte('booked_on', first).lt('booked_on', until).order('booked_on').abortSignal(signal)
      if (error) throw error
      return data.map(row => row.booked_on)
    },
    async change(date, lock) {
      const request = lock ? dates().insert({ booked_on: date }) : dates().delete().eq('booked_on', date)
      // Require a returned row, including on DELETE where RLS can hide all rows.
      const { data, error } = await request.select('booked_on').single()
      if (error || data?.booked_on !== date) throw error || new Error('Date change was not saved')
    },
    subscribe(refresh) {
      const channel = db.channel('rr-calendar')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'rr_booked_dates' }, refresh)
        .subscribe(status => {
          if (status === 'SUBSCRIBED') refresh()
        })
      return () => { db.removeChannel(channel) }
    },
  }
}
