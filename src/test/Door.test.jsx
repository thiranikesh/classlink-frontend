import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as attendanceApi from '@/api/attendanceApi'
import * as classApi from '@/api/classApi'
import * as instituteApi from '@/api/instituteApi'
import * as sessionApi from '@/api/sessionApi'
import * as studentApi from '@/api/studentApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import Door from '@/pages/office/Door'
import Settings from '@/pages/owner/Settings'
import Students from '@/pages/office/Students'
import Timetable from '@/pages/shared/Timetable'
import { today } from '@/validation/studentSchemas'

vi.mock('@/api/attendanceApi')
vi.mock('@/api/classApi')
vi.mock('@/api/examApi')
vi.mock('@/api/instituteApi')
vi.mock('@/api/sessionApi')
vi.mock('@/api/studentApi')

const MATHS = { id: 1, className: 'Maths 10', hallName: 'Hall A', startsAt: '2026-12-29T16:00:00', endsAt: '2026-12-29T18:00:00' }
const SCIENCE = { ...MATHS, id: 2, className: 'Science 10' }
const answer = (result, more) => ({ result, studentNo: 'ABC-00005', studentName: 'Amara Dias', session: MATHS, status: 'PRESENT', arrivedAt: '2026-12-29T15:55:00', leftAt: null, fee: { month: '2026-12', status: 'PAID', balance: 0 }, overdue: 0, parentsTold: true, choices: [], ...more })
const page = (...items) => ({ items, page: 0, totalPages: 1, totalItems: items.length })
const STUDENT = { id: 5, version: 0, studentNo: 'ABC-00005', fullName: 'Amara Dias', dateOfBirth: '2012-05-14', gender: null, school: 'Royal', grade: 10, address: 'Colombo', mobile: null, status: 'ACTIVE', passwordSet: true, cardNumber: '04A32B19', parents: [], classes: [] }

beforeEach(() => {
  vi.resetAllMocks()
  attendanceApi.getUnmarkedClasses.mockResolvedValue([])
  classApi.findClasses.mockResolvedValue(page())
  studentApi.findStudents.mockResolvedValue(page(STUDENT))
  attendanceApi.getAttendance.mockResolvedValue({
    className: 'Maths 10', startsAt: MATHS.startsAt, endsAt: MATHS.endsAt,
    students: [
      { studentId: 5, studentName: 'Amara Dias', status: 'LATE', arrivedAt: '2026-12-29T16:20:00', leftAt: '2026-12-29T17:00:00', leftEarly: true },
      { studentId: 6, studentName: 'Nimal Perera', status: null, arrivedAt: null, leftAt: null, leftEarly: false },
    ],
  })
})

function open(element, role = 'OFFICE') {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext value={{ user: { role, fullName: 'Kumari' } }}>
        <MemoryRouter>{element}</MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  )
}

test('a tap shows the student, and the field is ready for the next one', async () => {
  attendanceApi.tap.mockResolvedValueOnce(answer('ARRIVED')).mockResolvedValueOnce(answer('LEFT', { studentName: 'Nimal Perera', leftAt: '2026-12-29T18:02:00', fee: null, overdue: 2500, parentsTold: false, choices: [SCIENCE] }))
  open(<Door />)
  // A reader types into the field that has the focus and presses Enter.
  await userEvent.keyboard('04A32B19{Enter}')
  const result = within(screen.getByRole('status'))
  expect(await result.findByText('Arrived at 3:55 pm')).toBeInTheDocument()
  expect(result.getByText('Amara Dias')).toBeInTheDocument()
  expect(result.getByText('Paid')).toBeInTheDocument()
  expect(result.getByText('An SMS to the parents is waiting to be sent.')).toBeInTheDocument()
  expect(attendanceApi.tap.mock.calls[0][0]).toEqual({ code: '04A32B19' })
  expect(screen.getByLabelText('Card number or student ID')).toHaveValue('')

  await userEvent.keyboard('ABC-00006{Enter}')
  expect(await result.findByText('Left at 6:02 pm')).toBeInTheDocument()
  expect(result.getByText(/Overdue fees: Rs. 2,500.00/)).toBeInTheDocument()
  expect(result.queryByText('An SMS to the parents is waiting to be sent.')).not.toBeInTheDocument()
  attendanceApi.tap.mockResolvedValueOnce(answer('ARRIVED', { session: SCIENCE }))
  await userEvent.click(result.getByRole('button', { name: /Science 10/ }))
  await waitFor(() => expect(attendanceApi.tap.mock.calls[2][0]).toEqual({ code: 'ABC-00006', sessionId: 2 }))
})

test('a card that is not valid, and an error, are shown clearly', async () => {
  attendanceApi.tap.mockResolvedValueOnce(answer('NOT_VALID', { studentName: null, session: null, fee: null })).mockRejectedValueOnce(Object.assign(new Error(), { code: 'NETWORK' }))
  open(<Door />)
  await userEvent.keyboard('9999{Enter}')
  expect(await screen.findByText('This card or student ID is not valid')).toBeInTheDocument()
  await userEvent.keyboard('9999{Enter}')
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(screen.queryByText('This card or student ID is not valid')).not.toBeInTheDocument()
})

test('the operator chooses when two classes fit', async () => {
  attendanceApi.tap.mockResolvedValueOnce(answer('CHOOSE', { session: null, fee: null, choices: [MATHS, SCIENCE] })).mockResolvedValueOnce(answer('ARRIVED', { session: SCIENCE }))
  open(<Door />)
  await userEvent.keyboard('04A32B19{Enter}')
  await userEvent.click(await screen.findByRole('button', { name: /Science 10/ }))
  expect(await screen.findByText('Arrived at 3:55 pm')).toBeInTheDocument()
  expect(attendanceApi.tap.mock.calls[1][0]).toEqual({ code: '04A32B19', sessionId: 2 })
  expect(screen.getByLabelText('Card number or student ID')).toHaveFocus()
})

test('a locked student is let in with a reason', async () => {
  const locked = { session: MATHS, arrivedAt: null, studentId: 5, overdue: 2500, lock: { overdue: 2500, absences: 3 } }
  attendanceApi.tap.mockResolvedValueOnce(answer('NOT_LET_IN', locked)).mockResolvedValueOnce(answer('ARRIVED'))
  attendanceApi.letIn.mockResolvedValue()
  open(<Door />)
  await userEvent.keyboard('04A32B19{Enter}')
  expect(await screen.findByText('Locked: please go to the office')).toBeInTheDocument()
  expect(screen.getByText('Late fees: Rs. 2,500.00')).toBeInTheDocument()
  expect(screen.getByText('Classes missed in a row: 3')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Let in today' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Let in today' }))
  expect(await dialog.findByText('Fill in this field')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Reason'), 'Pays tomorrow')
  await userEvent.click(dialog.getByRole('button', { name: 'Let in today' }))
  expect(await screen.findByText('Arrived at 3:55 pm')).toBeInTheDocument()
  expect(attendanceApi.letIn.mock.calls[0][0]).toEqual({ studentId: 5, reason: 'Pays tomorrow' })
  expect(attendanceApi.tap.mock.calls[1][0]).toEqual({ code: '04A32B19', sessionId: 1 })
})

test('the office is told about a class to which nobody was marked', async () => {
  attendanceApi.getUnmarkedClasses.mockResolvedValue([{ sessionId: 9, className: 'Science 10', startsAt: '2026-12-29T16:00:00' }])
  open(<Door />)
  await userEvent.click(await screen.findByRole('button', { name: /Science 10/ }))
  expect(await screen.findByRole('dialog')).toBeInTheDocument()
  expect(attendanceApi.getAttendance).toHaveBeenCalledWith(9)
})

test('the owner turns on the locks', async () => {
  const settings = {
    version: 3, code: 'abc', name: 'Sipwin', address: 'Colombo', contactPhone: '+94112345678', receiptFooter: '', hasLogo: false, joinFeeRule: 'FULL_MONTH', dueDay: 10, lateAfterMin: 15, absentAfterMin: 30, showRank: false, attendanceAlertRate: 75,
    studentAiEnabled: false, studentAiDailyLimit: 5, paymentSmsEnabled: false, arrivalSmsEnabled: true, departureSmsEnabled: true, absenceSmsEnabled: true, latePaymentSmsEnabled: true, feeLockEnabled: false, feeLockDays: 7, absenceLockEnabled: false, absenceLockCount: 3,
    grades: [{ grade: 'W', minPercentage: 0 }],
  }
  instituteApi.getSettings.mockResolvedValue(settings)
  instituteApi.updateSettings.mockResolvedValue(settings)
  open(<Settings />, 'OWNER')
  await userEvent.click(await screen.findByRole('switch', { name: 'Do not let students in when a fee is late' }))
  const days = screen.getByLabelText('Days after the due date')
  await userEvent.clear(days)
  await userEvent.type(days, '14')
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(instituteApi.updateSettings.mock.calls[0][0]).toMatchObject({ feeLockEnabled: true, feeLockDays: 14, absenceLockEnabled: false, absenceSmsEnabled: true }))
})

test('a teacher excuses a student and takes it back', async () => {
  const student = { studentId: 6, studentName: 'Nimal Perera', status: 'ABSENT', arrivedAt: null, leftAt: null, leftEarly: false, reason: null }
  const list = (more) => ({ className: 'Maths 10', startsAt: MATHS.startsAt, endsAt: MATHS.endsAt, students: [{ ...student, ...more }] })
  attendanceApi.getAttendance.mockResolvedValueOnce(list()).mockResolvedValue(list({ status: 'EXCUSED', reason: 'Ill' }))
  attendanceApi.excuse.mockResolvedValue()
  attendanceApi.removeExcuse.mockResolvedValue()
  sessionApi.getWeek.mockResolvedValue([{ ...MATHS, id: 3, version: 0, status: 'SCHEDULED', startsAt: `${today()}T23:00:00`, endsAt: `${today()}T23:59:00`, originalStartsAt: null }])
  open(<Timetable />, 'TEACHER')
  await userEvent.click(await screen.findByRole('button', { name: /^Attendance of Maths 10/ }))
  expect(await screen.findByText('0 of 1 have come')).toBeInTheDocument()
  expect(screen.getByText('Absent')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Excuse Nimal Perera' }))
  await userEvent.type(screen.getByLabelText('Reason'), 'Ill')
  await userEvent.click(screen.getByRole('button', { name: 'Excuse' }))
  expect(await screen.findByText('Excused')).toBeInTheDocument()
  expect(attendanceApi.excuse.mock.calls[0][0]).toEqual({ sessionId: 3, studentId: 6, reason: 'Ill' })
  await userEvent.click(screen.getByRole('button', { name: 'Remove the excuse of Nimal Perera' }))
  await userEvent.type(screen.getByLabelText('Reason'), 'Mistake')
  await userEvent.click(screen.getByRole('button', { name: 'Remove excuse' }))
  await waitFor(() => expect(attendanceApi.removeExcuse.mock.calls[0][0]).toEqual({ sessionId: 3, studentId: 6, reason: 'Mistake' }))
})

test('a teacher sees who came, who was late and who left early', async () => {
  sessionApi.getWeek.mockResolvedValue([{ ...MATHS, id: 3, version: 0, status: 'SCHEDULED', startsAt: `${today()}T00:00:00`, endsAt: `${today()}T23:59:00`, originalStartsAt: null }])
  open(<Timetable />, 'TEACHER')
  await userEvent.click(await screen.findByRole('button', { name: /^Attendance of Maths 10/ }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(await dialog.findByText('1 of 2 have come')).toBeInTheDocument()
  expect(dialog.getByText('Late')).toBeInTheDocument()
  expect(dialog.getByText(/Left early, 5:00 pm/)).toBeInTheDocument()
  expect(dialog.getByText('Not arrived')).toBeInTheDocument()
  expect(attendanceApi.getAttendance).toHaveBeenCalledWith(3)
})

test('the office replaces a lost card', async () => {
  studentApi.giveCard.mockResolvedValue({ ...STUDENT, cardNumber: '77889900' })
  open(<Students />)
  await userEvent.click(await screen.findByRole('button', { name: /Edit.*Amara/ }))
  expect(await screen.findByText('04A32B19')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Replace card' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Replace card' }))
  await userEvent.type(dialog.getByLabelText('Card number'), '12')
  await userEvent.click(dialog.getByRole('button', { name: 'Replace card' }))
  expect(await dialog.findByText('A card number has 4 to 32 letters and digits')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Card number'), '345')
  await userEvent.click(dialog.getByRole('button', { name: 'Replace card' }))
  await waitFor(() => expect(studentApi.giveCard.mock.calls[0][0]).toEqual({ id: 5, number: '12345' }))
})

test('a card reader does not send the registration form', async () => {
  open(<Students />)
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const card = await screen.findByLabelText('Smart card number (optional)')
  await userEvent.type(card, '04A32B19{Enter}')
  expect(card).toHaveValue('04A32B19')
  // Only the name, which had the focus first. Sending the form would mark every empty field.
  expect(screen.getAllByText('Fill in this field')).toHaveLength(1)
  await userEvent.click(screen.getByRole('button', { name: 'Create a number' }))
  expect(card.value).toMatch(/^[0-9A-F]{8}$/)
})
