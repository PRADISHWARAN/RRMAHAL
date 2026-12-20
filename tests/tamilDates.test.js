import assert from 'node:assert/strict'
import test from 'node:test'
import { dayDetails, importantDays, weddingTimes } from '../src/lib/tamilDates.js'

test('calendar entries are real dates with bilingual labels and valid IST windows', () => {
  for (const date of [...Object.keys(weddingTimes), ...Object.keys(importantDays)]) {
    assert.equal(new Date(date + 'T00:00:00Z').toISOString().slice(0, 10), date)
  }
  for (const event of Object.values(importantDays)) {
    assert.ok(event.en && event.ta)
  }
  for (const range of Object.values(weddingTimes)) {
    if (range === null) continue
    const [start, end] = range.split('-')
    for (const time of [start, end]) assert.match(time, /^([01]\d|2[0-3]):[0-5]\d$/)
    assert.ok(start < end)
  }
})

test('a wedding and a festival can share a date', () => {
  const date = '2027-05-09'
  assert.equal(dayDetails(date, 'en').timing, '5:45 AM – 12:05 PM')
  assert.match(dayDetails(date, 'en').summary, /IST · Akshaya Tritiya/)
  assert.match(dayDetails(date, 'ta').summary, /காலை\s5:45 – மதியம்\s12:05 IST · அட்சய திருதியை/)
})

test('missing times, festivals and ordinary dates stay distinct', () => {
  assert.equal(dayDetails('2027-04-25', 'en').timing, 'Confirm time')
  assert.equal(dayDetails('2027-01-15', 'ta').summary, 'தைப் பொங்கல்')
  assert.equal(dayDetails('2027-01-21', 'en').summary, '')
  assert.equal(dayDetails('2028-01-20', 'en').summary, '')
})
