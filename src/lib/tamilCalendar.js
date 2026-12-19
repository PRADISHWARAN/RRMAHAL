/**
 * Panchangam-flavoured helpers for the booking calendar.
 *
 * Tamil solar months begin when the sun enters each sidereal sign. The
 * start days below are the usual Gregorian dates (they move by a day in
 * some years), so they are used only for headers and the quiet-month
 * notes — never to decide whether a date is auspicious. Muhurtham dates
 * always come from site.config.js.
 */
export const TAMIL_MONTHS = [
  { key: 'thai', en: 'Thai', ta: 'தை', m: 0, d: 14 },
  { key: 'maasi', en: 'Maasi', ta: 'மாசி', m: 1, d: 13 },
  { key: 'panguni', en: 'Panguni', ta: 'பங்குனி', m: 2, d: 15 },
  { key: 'chithirai', en: 'Chithirai', ta: 'சித்திரை', m: 3, d: 14 },
  { key: 'vaikasi', en: 'Vaikasi', ta: 'வைகாசி', m: 4, d: 15 },
  { key: 'aani', en: 'Aani', ta: 'ஆனி', m: 5, d: 15 },
  { key: 'aadi', en: 'Aadi', ta: 'ஆடி', m: 6, d: 17 },
  { key: 'aavani', en: 'Aavani', ta: 'ஆவணி', m: 7, d: 17 },
  { key: 'purattasi', en: 'Purattasi', ta: 'புரட்டாசி', m: 8, d: 17 },
  { key: 'aippasi', en: 'Aippasi', ta: 'ஐப்பசி', m: 9, d: 18 },
  { key: 'karthigai', en: 'Karthigai', ta: 'கார்த்திகை', m: 10, d: 17 },
  { key: 'margazhi', en: 'Margazhi', ta: 'மார்கழி', m: 11, d: 16 },
]

export const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ta: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
}
export const MONTHS_SHORT = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ta: MONTHS.ta,
}
export const WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ta: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'],
  taLong: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
}

/** Tamil month a Gregorian date falls in (approximate boundary). */
export function tamilMonthOf(date) {
  const m = date.getMonth()
  const cur = TAMIL_MONTHS[m]
  return date.getDate() >= cur.d ? cur : TAMIL_MONTHS[(m + 11) % 12]
}

/** The Tamil months a Gregorian month spans, e.g. ["Margazhi", "Thai"]. */
export function tamilSpan(year, month) {
  const first = tamilMonthOf(new Date(year, month, 1))
  const last = tamilMonthOf(new Date(year, month + 1, 0))
  return first.key === last.key ? [first] : [first, last]
}

/**
 * Margazhi, Aadi and Purattasi are traditionally kept free of weddings.
 * Returns the copy key for a note when such a month covers ≥ 10 days.
 */
export function quietMonth(year, month) {
  const days = new Date(year, month + 1, 0).getDate()
  const count = {}
  for (let d = 1; d <= days; d++) {
    const k = tamilMonthOf(new Date(year, month, d)).key
    count[k] = (count[k] || 0) + 1
  }
  for (const k of ['margazhi', 'aadi', 'purattasi']) if ((count[k] || 0) >= 10) return k
  return null
}

export const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

// Use the hall's local date, including for families enquiring from overseas.
const venueDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function todayAtVenue() {
  const parts = Object.fromEntries(venueDate.formatToParts().map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function parseIso(s) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** "Sun, 24 Jan 2027" / "24 ஜனவரி 2027, ஞாயிறு" */
export function formatDate(s, lang) {
  if (!s) return ''
  const dt = parseIso(s)
  if (lang === 'ta') return `${dt.getDate()} ${MONTHS.ta[dt.getMonth()]} ${dt.getFullYear()}, ${WEEKDAYS.taLong[dt.getDay()]}`
  return `${WEEKDAYS.en[dt.getDay()]}, ${dt.getDate()} ${MONTHS_SHORT.en[dt.getMonth()]} ${dt.getFullYear()}`
}
