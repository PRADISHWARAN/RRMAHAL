import { site } from '../site.config.js'

// Local civil dates and IST windows for planning only. No availability data here.
// Dates: https://www.tamildailycalendar.com/tamil_muhurtham_dates.php?Year=2027
// Windows: https://itsmy.wedding/blog/muhurtham-dates-2027-tamil (LiveChennai comparison)
// A null entry means the date is listed but the guide has no time for it.
export const weddingTimes = {
  '2027-01-20': '09:27-12:19',
  '2027-01-28': '08:02-13:00',
  '2027-02-08': '06:34-08:01',
  '2027-02-10': '09:28-12:23',
  '2027-02-11': '08:00-13:00',
  '2027-02-12': '06:32-10:55',
  '2027-02-18': '07:58-13:00',
  '2027-02-25': '07:56-13:00',
  '2027-02-26': '06:26-10:14',
  '2027-03-04': '07:52-13:00',
  '2027-03-10': '09:19-12:19',
  '2027-03-11': '11:22-13:00',
  '2027-03-12': '06:18-10:48',
  '2027-03-15': '06:16-07:47',
  '2027-03-17': '09:16-12:17',
  '2027-03-18': '07:45-13:00',
  '2027-03-24': '09:13-12:15',
  '2027-03-25': '07:41-13:00',
  '2027-04-01': '07:37-13:00',
  '2027-04-04': '06:03-12:12',
  '2027-04-08': '07:33-13:00',
  '2027-04-11': '05:59-12:10',
  '2027-04-12': '05:58-07:31',
  '2027-04-18': '06:07-12:08',
  '2027-04-23': '05:52-10:33',
  '2027-04-25': null,
  '2027-04-26': '08:58-10:32',
  '2027-05-03': '05:47-07:22',
  '2027-05-09': '05:45-12:05',
  '2027-05-12': '08:54-12:05',
  '2027-05-16': '05:43-12:05',
  '2027-05-17': '08:54-10:29',
  '2027-05-23': '05:42-12:05',
  '2027-05-26': '08:53-12:05',
  '2027-05-27': '07:17-13:00',
  '2027-05-28': '05:41-06:26',
  '2027-06-07': '08:54-10:31',
  '2027-06-10': null,
  '2027-06-13': '05:42-12:08',
  '2027-06-14': '08:55-10:32',
  '2027-06-23': '08:57-12:11',
  '2027-06-24': '07:21-13:00',
  '2027-06-25': '05:44-10:34',
  '2027-07-05': '05:47-07:23',
  '2027-07-07': null,
  '2027-07-09': '05:48-10:37',
  '2027-07-14': '09:02-12:14',
  '2027-07-16': '12:20-13:00',
  '2027-08-20': '07:42-10:38',
  '2027-08-22': '11:12-12:11',
  '2027-08-23': '05:57-07:31',
  '2027-08-27': '05:57-10:24',
  '2027-08-29': '05:57-12:09',
  '2027-09-03': '05:58-10:35',
  '2027-09-05': '05:58-12:07',
  '2027-09-12': '05:58-12:05',
  '2027-09-13': '09:01-10:33',
  '2027-10-20': '08:56-11:53',
  '2027-10-22': '06:00-10:25',
  '2027-10-27': '08:57-11:52',
  '2027-11-01': '06:02-07:30',
  '2027-11-05': '06:03-10:25',
  '2027-11-08': '08:58-10:25',
  '2027-11-10': '08:59-11:52',
  '2027-11-11': '07:32-13:00',
  '2027-11-12': '07:57-10:26',
  '2027-11-15': '09:00-10:26',
  '2027-11-18': '07:35-13:00',
  '2027-11-25': '07:38-13:00',
  '2027-12-02': '07:41-13:00',
  '2027-12-05': '06:17-11:59',
  '2027-12-08': '09:09-12:00',
  '2027-12-09': '07:45-11:13',
  '2027-12-10': '06:20-10:36',
}

// Selected festivals: https://www.drikpanchang.com/tamil/tamil-calendar.html?geoname-id=1264527&year=2027
// Lunar observances: https://www.jothidaragasiyam.com/pournami-dates-2027 and /amavasai-dates-2027
const fullMoon = { en: 'Pournami', ta: 'பௌர்ணமி' }
const newMoon = { en: 'Amavasai', ta: 'அமாவாசை' }
export const importantDays = {
  '2026-12-20': { en: 'Vaikunta Ekadasi', ta: 'வைகுண்ட ஏகாதசி' },
  '2026-12-23': fullMoon,
  '2026-12-24': { en: 'Arudra Darisanam', ta: 'ஆருத்ரா தரிசனம்' },
  '2026-12-25': { en: 'Christmas', ta: 'கிறிஸ்துமஸ்' },
  '2027-01-01': { en: 'New Year’s Day', ta: 'ஆங்கிலப் புத்தாண்டு' },
  '2027-01-07': { en: 'Hanuman Jayanthi · Amavasai', ta: 'அனுமன் ஜெயந்தி · அமாவாசை' },
  '2027-01-14': { en: 'Bhogi', ta: 'போகி' },
  '2027-01-15': { en: 'Thai Pongal', ta: 'தைப் பொங்கல்' },
  '2027-01-16': { en: 'Mattu Pongal', ta: 'மாட்டுப் பொங்கல்' },
  '2027-01-17': { en: 'Kaanum Pongal', ta: 'காணும் பொங்கல்' },
  '2027-01-22': { en: 'Thaipusam · Pournami', ta: 'தைப்பூசம் · பௌர்ணமி' },
  '2027-01-26': { en: 'Republic Day', ta: 'குடியரசு தினம்' },
  '2027-02-06': { en: 'Thai Amavasai', ta: 'தை அமாவாசை' },
  '2027-02-13': { en: 'Ratha Sapthami', ta: 'ரத சப்தமி' },
  '2027-02-20': { en: 'Masi Magam · Pournami', ta: 'மாசி மகம் · பௌர்ணமி' },
  '2027-03-06': { en: 'Maha Shivaratri', ta: 'மகா சிவராத்திரி' },
  '2027-03-07': newMoon,
  '2027-03-15': { en: 'Karadaiyan Nombu', ta: 'காரடையான் நோன்பு' },
  '2027-03-22': { en: 'Panguni Uthiram · Pournami', ta: 'பங்குனி உத்திரம் · பௌர்ணமி' },
  '2027-04-06': newMoon,
  '2027-04-07': { en: 'Ugadi', ta: 'உகாதி' },
  '2027-04-14': { en: 'Tamil New Year', ta: 'தமிழ்ப் புத்தாண்டு' },
  '2027-04-15': { en: 'Rama Navami', ta: 'ராம நவமி' },
  '2027-04-20': { en: 'Chithirai Pournami', ta: 'சித்திரை பௌர்ணமி' },
  '2027-05-06': newMoon,
  '2027-05-09': { en: 'Akshaya Tritiya', ta: 'அட்சய திருதியை' },
  '2027-05-20': { en: 'Vaikasi Visakam · Pournami', ta: 'வைகாசி விசாகம் · பௌர்ணமி' },
  '2027-06-04': newMoon,
  '2027-06-18': fullMoon,
  '2027-07-03': newMoon,
  '2027-07-18': fullMoon,
  '2027-08-02': { en: 'Aadi Amavasai', ta: 'ஆடி அமாவாசை' },
  '2027-08-03': { en: 'Aadi Perukku', ta: 'ஆடிப்பெருக்கு' },
  '2027-08-05': { en: 'Aadi Pooram', ta: 'ஆடிப்பூரம்' },
  '2027-08-13': { en: 'Varalakshmi Vratham', ta: 'வரலட்சுமி விரதம்' },
  '2027-08-15': { en: 'Independence Day', ta: 'சுதந்திர தினம்' },
  '2027-08-16': fullMoon,
  '2027-08-25': { en: 'Gokulashtami', ta: 'கோகுலாஷ்டமி' },
  '2027-08-31': newMoon,
  '2027-09-04': { en: 'Vinayagar Chaturthi', ta: 'விநாயகர் சதுர்த்தி' },
  '2027-09-12': { en: 'Onam', ta: 'ஓணம்' },
  '2027-09-15': fullMoon,
  '2027-09-29': { en: 'Mahalaya Amavasai', ta: 'மகாளய அமாவாசை' },
  '2027-09-30': { en: 'Navaratri begins', ta: 'நவராத்திரி தொடக்கம்' },
  '2027-10-09': { en: 'Ayudha Pooja · Saraswati Pooja', ta: 'ஆயுத பூஜை · சரஸ்வதி பூஜை' },
  '2027-10-15': fullMoon,
  '2027-10-28': { en: 'Deepavali', ta: 'தீபாவளி' },
  '2027-10-29': newMoon,
  '2027-11-04': { en: 'Soorasamharam', ta: 'சூரசம்ஹாரம்' },
  '2027-11-13': fullMoon,
  '2027-11-27': newMoon,
  '2027-12-03': { en: 'Subramanya Sashti', ta: 'சுப்பிரமணிய சஷ்டி' },
  '2027-12-11': { en: 'Karthigai Deepam', ta: 'கார்த்திகை தீபம்' },
  '2027-12-13': fullMoon,
  '2027-12-25': { en: 'Christmas', ta: 'கிறிஸ்துமஸ்' },
  '2027-12-27': { en: 'Hanuman Jayanthi · Amavasai', ta: 'அனுமன் ஜெயந்தி · அமாவாசை' },
}

// Format wall-clock times directly so a visitor's time zone cannot shift the ceremony.
function clock(value, lang, omitPeriod = false) {
  const [hour, minutes] = value.split(':')
  const h = Number(hour)
  const time = `${h % 12 || 12}:${minutes}`
  if (lang === 'ta') {
    if (omitPeriod) return time
    return `${h < 12 ? 'காலை' : 'மதியம்'}\u00a0${time}`
  }
  return `${time} ${h < 12 ? 'AM' : 'PM'}`
}

export function dayDetails(date, lang) {
  const c = site.copy.calendar
  const range = weddingTimes[date]
  const isM = range !== undefined || site.booking.muhurtham.includes(date)
  const event = importantDays[date]?.[lang] || ''
  const [start, end] = range?.split('-') || []
  const samePeriod = (start < '12:00') === (end < '12:00')
  const time = range ? `${clock(start, lang)} – ${clock(end, lang, samePeriod)}` : ''
  const timing = isM ? time || c.confirmTime[lang] : ''
  const wedding = isM ? `${c.legend.muhurtham[lang]} · ${timing}${time ? ' IST' : ''}` : ''
  return { isM, event, timing, summary: [wedding, event].filter(Boolean).join(' · ') }
}
