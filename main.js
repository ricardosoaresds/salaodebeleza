import { bounds, dateKey, localDate, readBookings, services, slots, storageKey, timeLabel } from './booking.js'
import { messages } from './messages.js'

const languageKey = 'black-salon.language'
const form = document.querySelector('#booking-form')
const service = document.querySelector('#service')
const date = document.querySelector('#date')
const time = document.querySelector('#time')
const availability = document.querySelector('#availability')
const confirmation = document.querySelector('#confirmation')
const saved = document.querySelector('#saved-bookings')
const list = document.querySelector('#booking-list')
const submit = form.querySelector('button')
let language = 'pt-BR'
let records = []
let status = ''
let focusAfterCancel = false

try {
  const preferred = localStorage.getItem(languageKey)
  if (Object.hasOwn(messages, preferred)) language = preferred
  records = readBookings(localStorage)
} catch {
  status = 'storageError'
}

function translate() {
  const copy = messages[language]
  document.documentElement.lang = language
  document.title = copy.pageTitle
  for (const element of document.querySelectorAll('[data-text]')) element.textContent = copy[element.dataset.text]
  for (const element of document.querySelectorAll('[data-label]')) element.setAttribute('aria-label', copy[element.dataset.label])
  for (const element of document.querySelectorAll('[data-alt]')) element.alt = copy[element.dataset.alt]
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language))
  }

  const selected = service.value
  service.replaceChildren(...Object.entries(services).map(([id, minutes]) =>
    new Option(copy[id] + ' · ' + minutes + ' min', id)))
  if (selected) service.value = selected
  render()
}

function render() {
  const copy = messages[language]
  const range = bounds()
  date.min = range.min
  date.max = range.max
  const times = slots(service.value, date.value, records)
  const selected = time.value
  time.replaceChildren(new Option(copy.chooseTime, ''), ...times.map(start => new Option(timeLabel(start), String(start))))
  if (times.map(String).includes(selected)) time.value = selected
  time.disabled = times.length === 0
  submit.disabled = times.length === 0
  availability.textContent = times.length ? copy.schedule : copy.unavailable
  confirmation.textContent = copy[status] ?? ''
  saved.hidden = records.length === 0

  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium' })
  const items = [...records].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
  list.replaceChildren(...items.map(record => {
    const item = document.createElement('li')
    const details = document.createElement('span')
    details.textContent = [copy[record.service], formatter.format(localDate(record.date)), timeLabel(record.start)].join(' · ')
    const cancel = document.createElement('button')
    cancel.type = 'button'
    cancel.textContent = copy.cancel
    cancel.setAttribute('aria-label', copy.cancel + ' — ' + details.textContent)
    cancel.addEventListener('click', () => {
      focusAfterCancel = true
      changeRecords(current => current.filter(booking => booking.id !== record.id), 'cancelled')
    })
    item.append(details, cancel)
    return item
  }))
  if (focusAfterCancel) {
    focusAfterCancel = false
    const target = list.querySelector('button') ?? service
    target.focus()
  }
}

function changeRecords(update, nextStatus) {
  try {
    records = readBookings(localStorage)
    const updated = update(records)
    if (updated) {
      localStorage.setItem(storageKey, JSON.stringify(updated))
      records = updated
      status = nextStatus
    } else {
      status = 'unavailable'
    }
  } catch {
    status = 'storageError'
  }
  render()
}

for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    language = button.dataset.language
    try { localStorage.setItem(languageKey, language) } catch { /* Language still works for this visit. */ }
    translate()
  })
}
service.addEventListener('change', render)
date.addEventListener('change', render)
form.addEventListener('submit', event => {
  event.preventDefault()
  if (!time.value) return
  const selection = { service: service.value, date: date.value, start: Number(time.value) }
  changeRecords(current => slots(selection.service, selection.date, current).includes(selection.start)
    ? [...current, { ...selection, id: crypto.randomUUID() }]
    : null, 'confirmed')
})
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return
  try {
    records = readBookings(localStorage)
    render()
  } catch {
    status = 'storageError'
    render()
  }
})

const first = new Date()
while ([0, 1].includes(first.getDay()) || !slots('cut', dateKey(first), records).length) {
  first.setDate(first.getDate() + 1)
  if (dateKey(first) > bounds().max) break
}
date.value = dateKey(first) <= bounds().max ? dateKey(first) : bounds().min
translate()
form.hidden = false
