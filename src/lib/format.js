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

/** Shows +94771234567 as 077 123 4567 */
export function formatPhone(value) {
  const match = /^\+94(\d{2})(\d{3})(\d{4})$/.exec(value ?? '')
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : (value ?? '')
}
