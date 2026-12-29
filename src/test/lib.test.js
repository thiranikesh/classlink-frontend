import { expect, test } from 'vitest'
import { instituteCodeFrom, instituteUrl } from '@/lib/address'
import { formatMoney, formatPhone, formatTime } from '@/lib/format'
import { entriesOn, lastSessionDay, weekStart } from '@/lib/timetable'
import en from '@/locales/en/translation.json'
import si from '@/locales/si/translation.json'
import { mobile } from '@/validation/common'

test('money is shown with Rs.', () => {
  expect(formatMoney(2000)).toBe('Rs. 2,000.00')
  expect(formatMoney(1234567.5)).toBe('Rs. 1,234,567.50')
})

test('mobile numbers are shown and checked in the local form', async () => {
  expect(formatPhone('+94771234567')).toBe('077 123 4567')
  for (const value of ['077 123 4567', '0771234567', '94771234567', '+94 77 123 4567']) {
    expect(await mobile.isValid(value)).toBe(true)
  }
  expect(await mobile.isValid('0112345678')).toBe(false)
})

test('class times are shown in the 12-hour form', () => {
  expect(['00:15:00', '09:05', '12:00:00', '16:30:00', undefined].map(formatTime)).toEqual(['12:15 am', '9:05 am', '12:00 pm', '4:30 pm', ''])
})

test('weeks start on Monday, and classes can move to the end of next month', () => {
  expect(['2026-12-28', '2027-01-03', '2027-01-04'].map(weekStart)).toEqual(['2026-12-28', '2026-12-28', '2027-01-04'])
  expect(['2026-12-31', '2027-01-15', '2028-01-31'].map(lastSessionDay)).toEqual(['2027-01-31', '2027-02-28', '2028-02-29'])
})

test('a class moved to another day is shown on both days, but once when only its time changed', () => {
  const moved = { startsAt: '2026-12-31T10:00:00', originalStartsAt: '2026-12-29T16:00:00' }
  expect(entriesOn('2026-12-29', [moved]).map((entry) => entry.movedAway)).toEqual([true])
  expect(entriesOn('2026-12-31', [moved]).map((entry) => entry.movedAway)).toEqual([false])
  expect(entriesOn('2026-12-29', [{ ...moved, startsAt: '2026-12-29T18:00:00' }]).map((entry) => entry.movedAway)).toEqual([false])
})

test('both languages have the same texts and placeholders', () => {
  const flatten = (node, path = '') =>
    typeof node === 'string'
      ? [[path, (node.match(/{{\w+}}/g) ?? []).sort().join()]]
      : Object.entries(node).flatMap(([key, value]) => flatten(value, `${path}.${key}`))
  expect(flatten(si)).toEqual(flatten(en))
})

test('institutes are recognised by their address', () => {
  expect(instituteCodeFrom('sipwin.example.lk', 'example.lk')).toBe('sipwin')
  for (const host of ['example.lk', 'www.example.lk', 'sipwin.example.lk.evil.com', 'a.sipwin.example.lk', 'sipwinexample.lk']) {
    expect(instituteCodeFrom(host, 'example.lk')).toBeNull()
  }
  expect(instituteUrl('sipwin', '/login')).toMatch(/^http:\/\/sipwin\.localhost(:\d+)?\/login$/)
})
