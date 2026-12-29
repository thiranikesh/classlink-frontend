const ZONE = 'Asia/Colombo'

const amount = new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: ZONE })
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: ZONE })

/** Every amount in the app is shown with this, for example Rs. 2,000.00 */
export function formatMoney(value) {
  return `Rs. ${amount.format(value)}`
}

export function formatDateTime(value) {
  return value ? dateTime.format(new Date(value)) : ''
}

export function formatDate(value) {
  return value ? date.format(new Date(value)) : ''
}

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Shows 2026-12 as December 2026 */
export function formatMonth(value) {
  return value ? month.format(new Date(`${value}-01T00:00:00Z`)) : ''
}

/** Shows 42 as 000042, as in the SMS about a payment */
export const formatReceiptNo = (value) => String(value).padStart(6, '0')

/** Shows 16:00:00 as 4:00 pm. Class times are local times, so they are never moved to another time zone. */
export function formatTime(value) {
  const match = /^(\d{2}):(\d{2})/.exec(value ?? '')
  if (!match) return ''
  const hour = Number(match[1])
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? 'am' : 'pm'}`
}

/** Shows the local time 2026-12-29T16:00:00 as 29 Dec 2026, 4:00 pm */
export function formatLocal(value) {
  return value ? `${formatDate(value.slice(0, 10))}, ${formatTime(value.slice(11))}` : ''
}

const OFFSET = '+05:30'
const OFFSET_MS = 5.5 * 60 * 60 * 1000

/** Turns a moment into the Sri Lankan time that a date and time field needs, such as 2026-12-29T16:00 */
export const toLocalInput = (value) => new Date(new Date(value).getTime() + OFFSET_MS).toISOString().slice(0, 16)

/** The moment meant by a date and time field, wherever the browser is. */
export const fromLocalInput = (value) => new Date(`${value.slice(0, 16)}${OFFSET}`).toISOString()

/** Shows 1572864 as 1.5 MB */
export function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Shows +94771234567 as 077 123 4567 */
export function formatPhone(value) {
  const match = /^\+94(\d{2})(\d{3})(\d{4})$/.exec(value ?? '')
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : (value ?? '')
}
