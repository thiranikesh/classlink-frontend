import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import * as classApi from '@/api/classApi'
import * as studentApi from '@/api/studentApi'
import '@/lib/i18n'
import Students from '@/pages/office/Students'
import { isAdult } from '@/validation/studentSchemas'

vi.mock('@/api/classApi')
vi.mock('@/api/studentApi')

const NIMAL = {
  id: 5, version: 2, studentNo: 'ABC-00001', fullName: 'Nimal Perera', dateOfBirth: '2012-05-14', gender: null, school: 'Royal College',
  grade: 10, address: 'Colombo', mobile: null, status: 'ACTIVE', passwordSet: true,
  parents: [{ id: 9, fullName: 'Kamala Perera', mobile: '+94771234567', relationship: 'MOTHER', primary: true, passwordSet: false }],
}

const openClass = (id, name, monthlyFee, enrolled) => ({ id, name, monthlyFee, enrolled, grade: 10, capacity: 30, teacherName: 'Sunil Silva', status: 'ACTIVE', slots: [] })
const CLASSES = [openClass(1, 'Maths 10', 2000, 5), openClass(2, 'Science 10', 1500.5, 5), openClass(3, 'English 10', 1000, 30)]

beforeEach(() => {
  vi.resetAllMocks()
  studentApi.findStudents.mockResolvedValue({ items: [NIMAL], page: 0, totalPages: 1 })
  classApi.findClasses.mockResolvedValue({ items: CLASSES, page: 0, totalPages: 1 })
  studentApi.findParent.mockResolvedValue({ id: 9, fullName: 'Kamala Perera', mobile: '+94771234567' })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Students />
    </QueryClientProvider>,
  )
})

test('editing a student keeps their parents and version', async () => {
  studentApi.updateStudent.mockResolvedValue(NIMAL)
  await userEvent.click(await screen.findByRole('button', { name: 'Edit Nimal Perera' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('switch'))
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(studentApi.updateStudent).toHaveBeenCalled())
  expect(studentApi.updateStudent.mock.calls[0][0]).toMatchObject({
    id: 5, version: 2, status: 'INACTIVE', grade: 10, gender: null, mobile: null, parents: [{ id: 9, primary: true }],
  })
})

test('the hall of each class is shown, and classes change while editing', async () => {
  const slots = [{ id: 1, dayOfWeek: 2, startTime: '16:00:00', endTime: '18:00:00', hallName: 'Hall A' }]
  const inClass = { ...NIMAL, classes: [{ enrolmentId: 11, classId: 1, className: 'Maths 10', startDate: '2026-02-01', endDate: null, slots }] }
  studentApi.findStudents.mockResolvedValue({ items: [inClass], page: 0, totalPages: 1 })
  classApi.enrol.mockResolvedValue({})
  classApi.endEnrolment.mockResolvedValue({})
  await userEvent.type(await screen.findByRole('searchbox'), 'Nimal')
  // Once in the row for phones and once in its own column.
  expect(await screen.findAllByText('Hall A')).toHaveLength(2)
  await userEvent.click(screen.getByRole('button', { name: 'Edit Nimal Perera' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByText('Hall A')).toBeInTheDocument()

  await userEvent.click(dialog.getByRole('button', { name: 'Add to a class' }))
  const join = within(await screen.findByRole('dialog', { name: 'Add to a class' }))
  await waitFor(() => expect([...document.querySelectorAll('select[name="classId"] option')].map((option) => option.textContent)).toContain('Science 10'))
  expect(document.querySelector('select[name="classId"]')).not.toHaveTextContent('Maths 10')
  fireEvent.change(document.querySelector('select[name="classId"]'), { target: { value: '2' } })
  await userEvent.click(join.getByRole('button', { name: 'Add to a class' }))
  await waitFor(() => expect(classApi.enrol.mock.calls[0]?.[0]).toMatchObject({ classId: 2, studentId: 5, allowOverlap: false }))

  await userEvent.click(await dialog.findByRole('button', { name: 'Remove from Maths 10' }))
  const leave = within(await screen.findByRole('dialog', { name: 'Remove from class' }))
  await userEvent.click(leave.getByRole('button', { name: 'Remove from class' }))
  await waitFor(() => expect(classApi.endEnrolment.mock.calls[0]?.[0]).toMatchObject({ classId: 1, enrolmentId: 11 }))
  expect(studentApi.updateStudent).not.toHaveBeenCalled()
})

test('the form is checked, and a known mobile offers the registered parent', async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Add student' }))
  expect((await dialog.findAllByText('Fill in this field')).length).toBeGreaterThan(4)
  expect(dialog.getByText('Consent is needed to register a student')).toBeInTheDocument()
  expect(studentApi.createStudent).not.toHaveBeenCalled()

  await userEvent.type(dialog.getByLabelText('Mobile number'), '0771234567')
  await userEvent.click(await dialog.findByRole('button', { name: 'Link this parent' }))
  expect(await dialog.findByText('Kamala Perera is already registered and will be linked.')).toBeInTheDocument()
  expect(dialog.getAllByLabelText('Full name')[1]).toHaveValue('Kamala Perera')
})

test('the list shows who has not set a password', async () => {
  const row = within((await screen.findByText('Nimal Perera')).closest('tr'))
  expect(row.getAllByText('Password not set')).toHaveLength(1)
})

test('a new login has a language, but a registered parent keeps their own', async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getAllByLabelText('Language for login and SMS')).toHaveLength(2)
  await userEvent.type(dialog.getByLabelText('Mobile number'), '0771234567')
  await dialog.findByRole('button', { name: 'Link this parent' })
  expect(dialog.getAllByLabelText('Language for login and SMS')).toHaveLength(1)
})

test('classes are chosen during registration, with their total fee', async () => {
  const refusal = (code, details) => Object.assign(new Error(code), { isApiError: true, status: 409, code, details })
  studentApi.createStudent
    .mockRejectedValueOnce(refusal('POSSIBLE_DUPLICATE'))
    .mockRejectedValueOnce(refusal('TIMETABLE_OVERLAP', { className: 'Maths 10', hall: 'A', day: 1, start: '08:00', end: '10:00' }))
    .mockResolvedValue(NIMAL)
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByText('Choose a grade to see its classes.')).toBeInTheDocument()
  const fill = (label, value, index = 0) => fireEvent.change(dialog.getAllByLabelText(label)[index], { target: { value } })
  fill('Full name', 'Amara Dias')
  fill('Date of birth', '2011-03-04')
  fill('School', 'Visakha')
  fill('Address', 'Kandy')
  fill('Mobile number', '0712345678')
  fill('Full name', 'Ruwan Dias', 1)
  fireEvent.change(document.querySelector('select[name="grade"]'), { target: { value: '10' } })
  await userEvent.click(await dialog.findByRole('checkbox', { name: /Maths 10/ }))
  await userEvent.click(dialog.getByRole('checkbox', { name: /Science 10/ }))
  expect(dialog.getByRole('checkbox', { name: /English 10/ })).toBeDisabled()
  expect(dialog.getByText('Rs. 3,500.50')).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('switch', { name: 'Consent received' }))

  await userEvent.click(dialog.getByRole('button', { name: 'Add student' }))
  await dialog.findByText(/already registered\. Check the list/)
  await userEvent.click(dialog.getByRole('button', { name: 'Add anyway' }))
  await dialog.findByText(/This overlaps Maths 10 on Monday, 8:00 am to 10:00 am/)
  await userEvent.click(dialog.getByRole('button', { name: 'Add anyway' }))
  await waitFor(() => expect(studentApi.createStudent).toHaveBeenCalledTimes(3))
  expect(studentApi.createStudent.mock.calls.map(([values]) => [values.classIds, values.allowDuplicate, values.allowOverlap])).toEqual([
    [[1, 2], false, false], [[1, 2], true, false], [[1, 2], true, true],
  ])
})

test('students are adults from their 18th birthday', () => {
  vi.useFakeTimers({ now: new Date('2026-12-28T06:00:00Z'), toFake: ['Date'] })
  expect(isAdult('2008-12-28')).toBe(true)
  expect(isAdult('2008-12-29')).toBe(false)
  vi.useRealTimers()
})
