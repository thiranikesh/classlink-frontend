import { formatTime } from '@/lib/format'

/** 1 is Monday and 7 is Sunday, as in the backend. */
export const DAYS = ['1', '2', '3', '4', '5', '6', '7']

export const timeRange = (start, end) => `${formatTime(start)} – ${formatTime(end)}`

export const slotText = (slot, t) => `${t(`days.${slot.dayOfWeek}`)}, ${timeRange(slot.startTime, slot.endTime)}`

/** The halls a class uses, each one once. */
export const hallNames = (slots) => [...new Set(slots.map((slot) => slot.hallName))].join(', ')

/** The weekday number of a date such as 2026-12-28. */
export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7

/** The date some days later, or earlier when the number is negative. */
export function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

/** The Monday of the week. */
export const weekStart = (date) => addDays(date, 1 - weekday(date))

/** Class dates exist up to the end of next month, so a class cannot be moved further. */
export function lastSessionDay(date) {
  const [year, month] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10)
}

const now = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Asia/Colombo' })

/** A class can be changed until it ends. Both times are local times in Sri Lanka. */
export const canChange = ({ status, endsAt }) => status !== 'CANCELLED' && endsAt > now.format(new Date()).replace(' ', 'T')

/** Students can arrive from an hour before the class. */
export const hasOpened = ({ status, startsAt }) => status !== 'CANCELLED' && startsAt <= now.format(new Date(Date.now() + 60 * 60 * 1000)).replace(' ', 'T')

const dayOf = (value) => value?.slice(0, 10)

/** What to show on one day. A class moved to another day is also shown where it was before. */
export function entriesOn(day, sessions) {
  return sessions
    .flatMap((session) => {
      const movedAway = session.originalStartsAt && dayOf(session.originalStartsAt) !== dayOf(session.startsAt)
      return [
        dayOf(session.startsAt) === day && { session, movedAway: false, at: session.startsAt },
        movedAway && dayOf(session.originalStartsAt) === day && { session, movedAway: true, at: session.originalStartsAt },
      ]
    })
    .filter(Boolean)
    .sort((a, b) => a.at.localeCompare(b.at))
}
