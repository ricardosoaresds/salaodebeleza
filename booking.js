// Schedule rules use local calendar dates and wall-clock minutes.
export const services = Object.freeze({ cut: 60, hydration: 90, styling: 30 })
export const storageKey = 'black-salon.bookings.v1'

export function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, '0')).join('-')
}

export function bounds(now = new Date()) {
  const last = new Date(now)
  last.setDate(last.getDate() + 30)
  return { min: dateKey(now), max: dateKey(last) }
}

export function localDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const parsed = new Date(value + 'T12:00:00')
  return Number.isNaN(parsed.valueOf()) || dateKey(parsed) !== value ? null : parsed
}

export function slots(service, date, bookings = [], now = new Date()) {
  const duration = Object.hasOwn(services, service) ? services[service] : null
  const day = localDate(date)
  const { min, max } = bounds(now)
  if (!duration || !day || date < min || date > max || [0, 1].includes(day.getDay())) return []

  const currentMinute = now.getHours() * 60 + now.getMinutes()
  const closing = (day.getDay() === 6 ? 16 : 18) * 60
  const available = []
  for (let start = 9 * 60; start + duration <= closing; start += 30) {
    if (date === min && start <= currentMinute) continue
    const overlaps = bookings.some(booking => booking.date === date &&
      start < booking.start + services[booking.service] &&
      booking.start < start + duration)
    if (!overlaps) available.push(start)
  }
  return available
}

export function timeLabel(minutes) {
  return [Math.floor(minutes / 60), minutes % 60].map(value => String(value).padStart(2, '0')).join(':')
}

export function readBookings(storage) {
  const records = JSON.parse(storage.getItem(storageKey) ?? '[]')
  if (!Array.isArray(records)) return []
  return records.filter(item => item && typeof item.id === 'string' &&
    Object.hasOwn(services, item.service) && localDate(item.date) &&
    Number.isInteger(item.start) && item.start >= 540 && item.start < 1080 && item.start % 30 === 0)
}
