import { formatTime } from '@/lib/format'

/** 1 is Monday and 7 is Sunday, as in the backend. */
export const DAYS = ['1', '2', '3', '4', '5', '6', '7']

export const timeRange = (start, end) => `${formatTime(start)} – ${formatTime(end)}`

export const slotText = (slot, t) => `${t(`days.${slot.dayOfWeek}`)}, ${timeRange(slot.startTime, slot.endTime)}`

/** The weekday number of a date such as 2026-12-28. */
export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7
