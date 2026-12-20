import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { site } from '../site.config.js'
import { iso, parseIso, todayAtVenue } from './tamilCalendar.js'
import { calendarApi, configured, demo } from './calendarApi.js'

export function useCalendar(api) {
  const [today, setToday] = useState(todayAtVenue)
  const months = useMemo(() => {
    const start = parseIso(today)
    return Array.from({ length: site.booking.monthsAhead }, (_, i) => {
      const date = new Date(start.getFullYear(), start.getMonth() + i, 1)
      return { y: date.getFullYear(), m: date.getMonth() }
    })
  }, [today])
  const { y, m } = months[months.length - 1]
  const until = iso(y + (m === 11 ? 1 : 0), (m + 1) % 12, 1)
  const [booked, setBooked] = useState(() => new Set(configured || demo ? [] : site.booking.booked))
  const [status, setStatus] = useState(configured || demo ? 'loading' : 'static')
  const pending = useRef(null)

  const refresh = useCallback(async () => {
    setToday(todayAtVenue())
    if (!api || document.hidden) return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const dates = await api.read(today, until, controller.signal)
      if (pending.current !== controller) return
      setBooked(prev => prev.size === dates.length && dates.every(day => prev.has(day)) ? prev : new Set(dates))
      setStatus('ready')
    } catch {
      // Keep the last known dates. Never imply an empty calendar on failure.
      if (pending.current === controller) setStatus('error')
    } finally {
      clearTimeout(timeout)
    }
  }, [api, today, until])

  useEffect(() => {
    refresh()
    const unsubscribe = api?.subscribe(refresh)
    const timer = setInterval(refresh, 60000)
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      pending.current?.abort()
      pending.current = null
      unsubscribe?.()
      clearInterval(timer)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [api, refresh])

  return { today, months, booked, status, refresh }
}

// Keep Supabase out of the initial 3D download and share one feed with the drawer.
export function usePublicCalendar() {
  const [api, setApi] = useState(null)
  const [failed, setFailed] = useState(false)
  const calendar = useCalendar(api)
  useEffect(() => {
    if (!configured && !demo) return
    const io = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        io.disconnect()
        calendarApi().then(setApi).catch(() => setFailed(true))
      }
    }, { rootMargin: '100% 0px' })
    io.observe(document.getElementById('calendar'))
    return () => io.disconnect()
  }, [])
  return failed ? { ...calendar, status: 'error' } : calendar
}
