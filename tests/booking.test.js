import assert from 'node:assert/strict'
import test from 'node:test'
import { bounds, localDate, readBookings, services, slots, timeLabel } from '../booking.js'
import { messages } from '../messages.js'

const fridayMorning = new Date(2026, 11, 4, 10, 5)

test('date bounds use the browser calendar and roll over into the next year', () => {
  assert.deepEqual(bounds(fridayMorning), { min: '2026-12-04', max: '2027-01-03' })
  assert.equal(localDate('2026-02-30'), null)
})

test('closed, past and out-of-range dates and unknown services have no slots', () => {
  for (const date of ['2026-12-03', '2026-12-06', '2026-12-07', '2027-01-05']) {
    assert.deepEqual(slots('cut', date, [], fridayMorning), [])
  }
  assert.deepEqual(slots('toString', '2026-12-05', [], fridayMorning), [])
})

test('same-day choices exclude elapsed time and respect closing time', () => {
  const result = slots('hydration', '2026-12-04', [], fridayMorning)
  assert.equal(timeLabel(result[0]), '10:30')
  assert.equal(timeLabel(result.at(-1)), '16:30')
  assert.equal(timeLabel(slots('cut', '2026-12-05', [], fridayMorning).at(-1)), '15:00')
})

test('overlap is rejected across services while adjacent appointments are allowed', () => {
  const records = [{ service: 'hydration', date: '2026-12-05', start: 600 }]
  const available = slots('cut', '2026-12-05', records, fridayMorning)
  assert(available.includes(540))
  for (const time of [570, 600, 630, 660]) assert(!available.includes(time))
  assert(available.includes(690))
})

test('invalid persisted entries are discarded', () => {
  const valid = { id: 'valid', service: 'cut', date: '2026-12-05', start: 540 }
  const storage = { getItem: () => JSON.stringify([null, { ...valid, start: 541 }, valid]) }
  assert.deepEqual(readBookings(storage), [valid])
})

test('both locales use the same keys and translate all services', () => {
  assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages['pt-BR']).sort())
  for (const id of Object.keys(services)) assert(messages.en[id] && messages['pt-BR'][id])
})
